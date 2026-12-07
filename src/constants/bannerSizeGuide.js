/** Recommended homepage banner sizes (CSS crops with object-fit: cover; exact px not enforced). */

export const HOME_BANNER_SLOTS = {
	1: {
		label: "Top hero",
		recommended: "1920 × 600–700 px",
		aspect: "≈ 16:5 to 16:6 landscape",
		notes: "Full-width homepage hero (slider ~600px tall / banner ~589px tall).",
	},
	2: {
		label: "Mid banner (top-left)",
		recommended: "1200 × 300–600 px",
		aspect: "≈ 2:1 landscape",
		notes: "Half-width tile; displayed at full column width × 300px height.",
	},
	3: {
		label: "Mid banner (top-right)",
		recommended: "1200 × 300–600 px",
		aspect: "≈ 2:1 landscape",
		notes: "Half-width tile; displayed at full column width × 300px height.",
	},
	4: {
		label: "Mid banner (bottom-left)",
		recommended: "1200 × 300–600 px",
		aspect: "≈ 2:1 landscape",
		notes: "Half-width tile; displayed at full column width × 300px height.",
	},
	5: {
		label: "Mid banner (bottom-right)",
		recommended: "1200 × 300–600 px",
		aspect: "≈ 2:1 landscape",
		notes: "Half-width tile; displayed at full column width × 300px height.",
	},
	6: {
		label: "Lower hero",
		recommended: "1920 × 600–700 px",
		aspect: "≈ 16:5 to 16:6 landscape",
		notes: "Full-width lower hero (~589px tall).",
	},
};

export const GENERIC_BANNER_UPLOAD_GUIDE = {
	title: "Recommended image sizes (homepage)",
	lines: [
		"Top / lower hero (positions 1 & 6): 1920 × 600–700 px",
		"Mid banners (positions 2–5): about 1200 × 300–600 px (≈ 2:1)",
		"Exact size is not required — images scale and crop to fit. Keep the subject centered.",
	],
};

export const LOOKBOOK_IMAGE_GUIDE = {
	recommended: "1000 × 1000 px or larger",
	aspect: "Square or portrait preferred",
	notes: "Lookbook main image shows up to ~500px wide with auto height.",
};

export const getHomeBannerSlotGuide = (position) => {
	const slot = HOME_BANNER_SLOTS[Number(position)];
	if (!slot) {
		return null;
	}
	return slot;
};

export const formatHomeBannerPositionLabel = (position) => {
	const slot = getHomeBannerSlotGuide(position);
	if (!slot) {
		return `Position ${position}`;
	}
	return `${position} — ${slot.label}`;
};
