package tfmwasm

import (
	"context"
	"os"
	"testing"
)

func TestNewRendererRejectsEmptyWasm(t *testing.T) {
	_, err := NewRenderer(context.Background(), nil)
	if err == nil {
		t.Fatal("expected empty wasm to be rejected")
	}
}

func TestRenderWithOptionalWasmFixture(t *testing.T) {
	path := os.Getenv("TFM_WASI_WASM")
	if path == "" {
		t.Skip("set TFM_WASI_WASM to run the wazero integration test")
	}

	wasm, err := os.ReadFile(path)
	if err != nil {
		t.Fatalf("read wasm fixture: %v", err)
	}

	ctx := context.Background()
	renderer, err := NewRenderer(ctx, wasm)
	if err != nil {
		t.Fatalf("new renderer: %v", err)
	}
	defer func() {
		if err := renderer.Close(ctx); err != nil {
			t.Fatalf("close renderer: %v", err)
		}
	}()

	result, err := renderer.Render(ctx, RenderInput{Markdown: "hello"})
	if err != nil {
		t.Fatalf("render: %v", err)
	}
	if result.RenderedText != "<p>hello</p>\n" {
		t.Fatalf("rendered text = %q", result.RenderedText)
	}
}
