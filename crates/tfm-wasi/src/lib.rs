use serde::Deserialize;
use serde_json::Value;
use std::slice;
use tfm_core::{ParseOptions, RenderOptions, StoreSnapshot};

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct WasiRenderInput {
    markdown: String,
    #[serde(default)]
    options: RenderOptions,
    #[serde(default)]
    store: StoreSnapshot,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct WasiParseInput {
    markdown: String,
    #[serde(default)]
    options: ParseOptions,
    #[serde(default)]
    store: StoreSnapshot,
}

#[no_mangle]
pub extern "C" fn tfm_alloc(len: usize) -> *mut u8 {
    let mut buffer = Vec::with_capacity(len);
    let ptr = buffer.as_mut_ptr();
    std::mem::forget(buffer);
    ptr
}

/// # Safety
///
/// `ptr` must have been returned by `tfm_alloc` with the same `len` and must not have been freed.
#[no_mangle]
pub unsafe extern "C" fn tfm_dealloc(ptr: *mut u8, len: usize) {
    if ptr.is_null() {
        return;
    }

    // SAFETY: The caller guarantees that `ptr` and `len` came from `tfm_alloc`.
    unsafe {
        drop(Vec::from_raw_parts(ptr, 0, len));
    }
}

/// # Safety
///
/// `ptr` must point to `len` initialized bytes containing UTF-8 JSON.
#[no_mangle]
pub unsafe extern "C" fn tfm_render(ptr: *const u8, len: usize) -> u64 {
    // TODO: Add ABI versioning and robust large payload handling before production use.
    render_entrypoint(ptr, len, |input| {
        tfm_core::render(&input.markdown, input.options, input.store)
    })
}

/// # Safety
///
/// `ptr` must point to `len` initialized bytes containing UTF-8 JSON.
#[no_mangle]
pub unsafe extern "C" fn tfm_render_inline(ptr: *const u8, len: usize) -> u64 {
    render_entrypoint(ptr, len, |input| {
        tfm_core::render_inline(&input.markdown, input.options, input.store)
    })
}

/// # Safety
///
/// `ptr` must point to `len` initialized bytes containing UTF-8 JSON.
#[no_mangle]
pub unsafe extern "C" fn tfm_parse(ptr: *const u8, len: usize) -> u64 {
    let bytes = read_input(ptr, len);
    let output = bytes
        .and_then(|bytes| {
            serde_json::from_slice::<WasiParseInput>(bytes).map_err(|error| error.to_string())
        })
        .and_then(|input| {
            tfm_core::parse(&input.markdown, input.options, input.store)
                .map_err(|error| error.to_string())
        })
        .map(|result| serde_json::to_value(result).expect("ParseResult should serialize"))
        .unwrap_or_else(error_value);

    write_result(&output)
}

#[no_mangle]
pub extern "C" fn tfm_free_result(packed: u64) {
    let (ptr, len) = unpack_ptr_len(packed);
    if ptr.is_null() {
        return;
    }

    // SAFETY: Results are allocated by `write_result` with capacity equal to length.
    unsafe {
        drop(Vec::from_raw_parts(ptr, len, len));
    }
}

fn render_entrypoint<F>(ptr: *const u8, len: usize, f: F) -> u64
where
    F: FnOnce(WasiRenderInput) -> Result<tfm_core::RenderResult, tfm_core::TfmError>,
{
    let bytes = read_input(ptr, len);
    let output = bytes
        .and_then(|bytes| {
            serde_json::from_slice::<WasiRenderInput>(bytes).map_err(|error| error.to_string())
        })
        .and_then(|input| f(input).map_err(|error| error.to_string()))
        .map(|result| serde_json::to_value(result).expect("RenderResult should serialize"))
        .unwrap_or_else(error_value);

    write_result(&output)
}

fn read_input<'a>(ptr: *const u8, len: usize) -> Result<&'a [u8], String> {
    if ptr.is_null() {
        return Err("input pointer is null".to_owned());
    }

    // SAFETY: The exported entrypoints document that the host must provide `len` initialized bytes.
    Ok(unsafe { slice::from_raw_parts(ptr, len) })
}

fn write_result(value: &Value) -> u64 {
    let mut bytes = serde_json::to_vec(value).expect("JSON value should serialize");
    let len = bytes.len();
    let ptr = bytes.as_mut_ptr();
    std::mem::forget(bytes);
    pack_ptr_len(ptr, len)
}

fn error_value(message: String) -> Value {
    serde_json::json!({
        "error": {
            "kind": "invalidInput",
            "message": message
        }
    })
}

fn pack_ptr_len(ptr: *mut u8, len: usize) -> u64 {
    // TODO: Return a structured ABI error if either component exceeds 32 bits.
    ((ptr as u64) << 32) | (len as u64 & 0xffff_ffff)
}

fn unpack_ptr_len(packed: u64) -> (*mut u8, usize) {
    let ptr = (packed >> 32) as u32 as usize as *mut u8;
    let len = (packed & 0xffff_ffff) as usize;
    (ptr, len)
}
