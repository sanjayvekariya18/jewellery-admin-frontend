const SHEET_LABELS = {
  product: "Product sheet",
  variant: "Sub Product sheet",
  diamond: "Diamond sheet",
  gemstone: "Gemstone sheet",
};

const ROW_META_LABELS = {
  duplicate: "Duplicate values",
  notDefine: "Missing values",
};

const isUuid = (value = "") =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    String(value)
  );

export const getBulkImportSheetLabel = (key) => SHEET_LABELS[key] || key;

export const getBulkImportRowLabel = (rowKey) => {
  if (ROW_META_LABELS[rowKey]) return ROW_META_LABELS[rowKey];
  if (/^\d+$/.test(String(rowKey))) return `Row ${rowKey}`;
  return String(rowKey);
};

export const formatBulkImportFieldMessage = (fieldKey, message) => {
  const text = String(message || "").trim();
  if (!text) return "";
  if (isUuid(fieldKey)) return text;
  // Backend already returns humanized full sentences.
  if (text.includes(":") || text.length > 24) return text;
  return `${fieldKey}: ${text}`;
};

export const extractBulkImportErrorState = (error) => {
  const payload = error?.errors;
  if (!payload) {
    return { errorState: {}, err: "Please check your Excel sheet and try again." };
  }

  // Structured sheet errors: { message: { product: {...}, ... } }
  if (payload.message && typeof payload.message === "object" && !Array.isArray(payload.message)) {
    return { errorState: payload.message, err: "" };
  }

  // Structured sheet errors without message wrapper
  if (payload.product || payload.variant || payload.diamond || payload.gemstone) {
    return { errorState: payload, err: "" };
  }

  if (typeof payload.message === "string") {
    return { errorState: {}, err: payload.message };
  }

  if (typeof payload === "string") {
    return { errorState: {}, err: payload };
  }

  return { errorState: {}, err: "Please check your Excel sheet and try again." };
};

export const flattenBulkImportMessages = (sheetErrors = {}) => {
  const items = [];

  Object.entries(sheetErrors).forEach(([rowKey, rowErrors]) => {
    if (typeof rowErrors === "string") {
      items.push({ rowLabel: getBulkImportRowLabel(rowKey), messages: [rowErrors] });
      return;
    }

    if (!Array.isArray(rowErrors)) return;

    const messages = [];
    rowErrors.forEach((errorObj) => {
      if (!errorObj || typeof errorObj !== "object") return;
      Object.entries(errorObj).forEach(([fieldKey, message]) => {
        const formatted = formatBulkImportFieldMessage(fieldKey, message);
        if (formatted) messages.push(formatted);
      });
    });

    if (messages.length) {
      items.push({ rowLabel: getBulkImportRowLabel(rowKey), messages });
    }
  });

  return items;
};
