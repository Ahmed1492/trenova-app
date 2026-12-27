"use client";
import { useEffect, useState } from "react";
import AddProduct from "./AddProduct";

export default function CustomizeProduct({ productId, variants, productOptions, stockNumber }) {
  const [selectedOption, setSelectedOption] = useState({});
  const [selectedVariant, setSelectedVariant] = useState();

  const isVariantInStock = (choices) =>
    variants.some(
      (v) =>
        v.stock?.inStock &&
        v.stock?.quantity > 0 &&
        v.choices &&
        Object.entries(choices).every(([k, val]) => v.choices[k] === val)
    );

  useEffect(() => {
    const variant = variants.find(
      (v) =>
        v.choices &&
        Object.entries(selectedOption).every(([k, val]) => v.choices[k] === val)
    );
    setSelectedVariant(variant);
  }, [selectedOption, variants]);

  if (stockNumber < 1) {
    return (
      <p className="min-h-[52px] flex items-center px-4 rounded-xl bg-[#F5F2F5] font-semibold text-[#57505A]">
        Out of stock
      </p>
    );
  }

  const choose = (name, value) => setSelectedOption((p) => ({ ...p, [name]: value }));

  return (
    <div className="flex flex-col gap-6">
      {productOptions.map((option) => (
        <fieldset key={option.name}>
          <legend className="mb-3 font-semibold text-[#17131A]">
            {option.name}
            {selectedOption[option.name] && (
              <span className="ml-2 font-normal text-[#57505A]">{selectedOption[option.name]}</span>
            )}
          </legend>

          <div className="flex flex-wrap gap-2.5">
            {option.choices.map((choice) => {
              const disabled = !isVariantInStock({ ...selectedOption, [option.name]: choice.description });
              const selected = selectedOption[option.name] === choice.description;

              if (option.name === "Color") {
                return (
                  <button
                    key={choice.description}
                    type="button"
                    onClick={() => !disabled && choose(option.name, choice.description)}
                    disabled={disabled}
                    aria-pressed={selected}
                    aria-label={`${choice.description}${disabled ? ", out of stock" : ""}`}
                    title={choice.description}
                    className={`relative w-11 h-11 rounded-full border-2 p-1 transition-colors ${
                      selected ? "border-[#17131A]" : "border-transparent hover:border-[#D8D1D9]"
                    } ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <span
                      className="block w-full h-full rounded-full border border-black/10"
                      style={{ backgroundColor: choice.description }}
                    />
                  </button>
                );
              }

              return (
                <button
                  key={choice.description}
                  type="button"
                  onClick={() => !disabled && choose(option.name, choice.description)}
                  disabled={disabled}
                  aria-pressed={selected}
                  className={`min-h-[44px] px-4 rounded-xl border font-semibold transition-colors ${
                    selected
                      ? "border-[#17131A] bg-[#17131A] text-white"
                      : disabled
                      ? "border-[#E4DEE5] text-[#B5AEB6] line-through cursor-not-allowed"
                      : "border-[#D8D1D9] text-[#17131A] hover:border-[#17131A]"
                  }`}
                >
                  {choice.value}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <AddProduct
        productId={productId}
        variantId={selectedVariant?._id || "00000000-0000-0000-0000-000000000000"}
        stockNumber={selectedVariant?.stock?.quantity || 0}
      />
    </div>
  );
}
