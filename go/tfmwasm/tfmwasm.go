package tfmwasm

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/tetratelabs/wazero"
	"github.com/tetratelabs/wazero/api"
	"github.com/tetratelabs/wazero/imports/wasi_snapshot_preview1"
)

type Renderer struct {
	runtime wazero.Runtime
	module  api.Module
}

type RenderInput struct {
	Markdown string         `json:"markdown"`
	Options  map[string]any `json:"options,omitempty"`
	Store    map[string]any `json:"store,omitempty"`
}

type RenderResult struct {
	RawText            string              `json:"rawText"`
	RenderedText       string              `json:"renderedText"`
	PlainText          string              `json:"plainText"`
	NotificationText   string              `json:"notificationText"`
	Mentions           []Mention           `json:"mentions"`
	ChannelReferences  []ChannelReference  `json:"channelReferences"`
	UserIconReferences []UserIconReference `json:"userIconReferences"`
	Stamps             []StampReference    `json:"stamps"`
	StampEffects       []StampEffect       `json:"stampEffects"`
	Spoilers           []SpoilerRange      `json:"spoilers"`
	Embeddings         []Embedding         `json:"embeddings"`
}

type Mention struct {
	Raw    string `json:"raw"`
	UserID string `json:"userId,omitempty"`
	Start  int    `json:"start"`
	End    int    `json:"end"`
}

type ChannelReference struct {
	Raw       string `json:"raw"`
	ChannelID string `json:"channelId,omitempty"`
	Start     int    `json:"start"`
	End       int    `json:"end"`
}

type UserIconReference struct {
	Raw    string `json:"raw"`
	UserID string `json:"userId,omitempty"`
	Start  int    `json:"start"`
	End    int    `json:"end"`
}

type StampReference struct {
	Raw     string `json:"raw"`
	StampID string `json:"stampId,omitempty"`
	Start   int    `json:"start"`
	End     int    `json:"end"`
}

type StampEffect struct {
	Raw     string `json:"raw"`
	StampID string `json:"stampId,omitempty"`
	Start   int    `json:"start"`
	End     int    `json:"end"`
}

type SpoilerRange struct {
	Start int `json:"start"`
	End   int `json:"end"`
}

type Embedding struct {
	Raw   string `json:"raw"`
	URL   string `json:"url"`
	Start int    `json:"start"`
	End   int    `json:"end"`
}

func NewRenderer(ctx context.Context, wasm []byte) (*Renderer, error) {
	if len(wasm) == 0 {
		return nil, errors.New("wasm binary is empty")
	}

	runtime := wazero.NewRuntime(ctx)
	if _, err := wasi_snapshot_preview1.Instantiate(ctx, runtime); err != nil {
		_ = runtime.Close(ctx)
		return nil, fmt.Errorf("instantiate WASI: %w", err)
	}

	module, err := runtime.Instantiate(ctx, wasm)
	if err != nil {
		_ = runtime.Close(ctx)
		return nil, fmt.Errorf("instantiate tfm module: %w", err)
	}

	return &Renderer{runtime: runtime, module: module}, nil
}

func (r *Renderer) Render(ctx context.Context, input RenderInput) (*RenderResult, error) {
	var result RenderResult
	if err := r.callJSON(ctx, "tfm_render", input, &result); err != nil {
		return nil, err
	}
	return &result, nil
}

func (r *Renderer) Close(ctx context.Context) error {
	if r == nil || r.runtime == nil {
		return nil
	}
	return r.runtime.Close(ctx)
}

func (r *Renderer) callJSON(ctx context.Context, exportName string, input any, output any) error {
	if r == nil || r.module == nil {
		return errors.New("renderer is closed or uninitialized")
	}

	encoded, err := json.Marshal(input)
	if err != nil {
		return fmt.Errorf("marshal input: %w", err)
	}

	packed, err := r.callWithBytes(ctx, exportName, encoded)
	if err != nil {
		return err
	}

	resultBytes, err := r.readPackedResult(ctx, packed)
	if err != nil {
		return err
	}

	var maybeError struct {
		Error *struct {
			Kind    string `json:"kind"`
			Message string `json:"message"`
		} `json:"error"`
	}
	if err := json.Unmarshal(resultBytes, &maybeError); err == nil && maybeError.Error != nil {
		return fmt.Errorf("tfm %s error: %s", maybeError.Error.Kind, maybeError.Error.Message)
	}

	if err := json.Unmarshal(resultBytes, output); err != nil {
		return fmt.Errorf("unmarshal output: %w", err)
	}
	return nil
}

func (r *Renderer) callWithBytes(ctx context.Context, exportName string, input []byte) (uint64, error) {
	alloc := r.module.ExportedFunction("tfm_alloc")
	dealloc := r.module.ExportedFunction("tfm_dealloc")
	call := r.module.ExportedFunction(exportName)
	if alloc == nil || dealloc == nil || call == nil {
		return 0, fmt.Errorf("missing required wasm export for %s", exportName)
	}

	allocResult, err := alloc.Call(ctx, uint64(len(input)))
	if err != nil {
		return 0, fmt.Errorf("call tfm_alloc: %w", err)
	}
	ptr := uint32(allocResult[0])
	defer func() {
		_, _ = dealloc.Call(ctx, uint64(ptr), uint64(len(input)))
	}()

	if ok := r.module.Memory().Write(ptr, input); !ok {
		return 0, errors.New("write input to wasm memory")
	}

	result, err := call.Call(ctx, uint64(ptr), uint64(len(input)))
	if err != nil {
		return 0, fmt.Errorf("call %s: %w", exportName, err)
	}
	return result[0], nil
}

func (r *Renderer) readPackedResult(ctx context.Context, packed uint64) ([]byte, error) {
	ptr := uint32(packed >> 32)
	len := uint32(packed & 0xffff_ffff)

	result, ok := r.module.Memory().Read(ptr, len)
	if !ok {
		return nil, errors.New("read result from wasm memory")
	}

	free := r.module.ExportedFunction("tfm_free_result")
	if free == nil {
		return nil, errors.New("missing required wasm export tfm_free_result")
	}
	defer func() {
		_, _ = free.Call(ctx, packed)
	}()

	out := make([]byte, len)
	copy(out, result)
	return out, nil
}
