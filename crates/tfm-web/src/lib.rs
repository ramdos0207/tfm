use serde::de::DeserializeOwned;
use tfm_core::{ParseOptions, RenderOptions, TfmError};
use wasm_bindgen::prelude::*;

#[wasm_bindgen(start)]
pub fn start() {
    console_error_panic_hook::set_once();
}

#[wasm_bindgen]
pub fn render(input: &str, options: JsValue, store: JsValue) -> Result<JsValue, JsValue> {
    let options = from_js_or_default(options)?;
    let store = from_js_or_default(store)?;
    tfm_core::render(input, options, store)
        .and_then(to_js)
        .map_err(error_to_js)
}

#[wasm_bindgen(js_name = renderInline)]
pub fn render_inline(input: &str, options: JsValue, store: JsValue) -> Result<JsValue, JsValue> {
    let options: RenderOptions = from_js_or_default(options)?;
    let store = from_js_or_default(store)?;
    tfm_core::render_inline(input, options, store)
        .and_then(to_js)
        .map_err(error_to_js)
}

#[wasm_bindgen]
pub fn parse(input: &str, options: JsValue, store: JsValue) -> Result<JsValue, JsValue> {
    let options: ParseOptions = from_js_or_default(options)?;
    let store = from_js_or_default(store)?;
    tfm_core::parse(input, options, store)
        .and_then(to_js)
        .map_err(error_to_js)
}

fn from_js_or_default<T>(value: JsValue) -> Result<T, JsValue>
where
    T: DeserializeOwned + Default,
{
    if value.is_undefined() || value.is_null() {
        return Ok(T::default());
    }

    serde_wasm_bindgen::from_value(value).map_err(|error| {
        error_to_js(TfmError::InvalidInput(format!(
            "failed to decode JavaScript value: {error}"
        )))
    })
}

fn to_js<T: serde::Serialize>(value: T) -> Result<JsValue, TfmError> {
    serde_wasm_bindgen::to_value(&value)
        .map_err(|error| TfmError::Internal(format!("failed to encode JavaScript value: {error}")))
}

fn error_to_js(error: TfmError) -> JsValue {
    serde_wasm_bindgen::to_value(&error).unwrap_or_else(|_| JsValue::from_str(&error.to_string()))
}
