import { globalApi } from '@/frontend/admin/api/AdminAxios';
import { AdminGridSettings } from '@/frontend/admin/component/banner/BannerView/AdminGrid';
import { AdminCategorySettings } from '@/frontend/admin/component/banner/BannerView/AdminCategory';
import { AdminSliderSettings } from '@/frontend/admin/component/banner/BannerView/AdminSlider';

export type BannerType = 'grid' | 'category' | 'slider';

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface BannerImageMeta {
  id: number;
  displayOrder: number;
  label: string;
  value: string;
  isMobile: boolean;          // backend column name
  mobileEnabled: boolean;     // frontend internal
  desktopFileName: string;
  mobileFileName: string;
  existingDesktopPath?: string;
  existingMobilePath?: string;
}

export interface BannerSubmitPayload {
  bannerType: BannerType;
  settings: AdminGridSettings | AdminCategorySettings | AdminSliderSettings;
  images: BannerImageMeta[];
  fileMap: Map<number, { desktop?: File; mobile?: File }>;
}

export type BannerSubmitResult =
  | { success: true; data: Record<string, unknown> }
  | { success: false; error: string; fieldErrors?: Record<string, string> };

// ─── Validation ───────────────────────────────────────────────────────────────

function validatePayload(
  payload: BannerSubmitPayload,
  isUpdate = false,
): Record<string, string> | null {
  const errors: Record<string, string> = {};

  if (!payload.bannerType || !['grid', 'category', 'slider'].includes(payload.bannerType)) {
    errors.bannerType = 'Banner type must be one of: grid, category, slider.';
  }

  if (!payload.settings || Object.keys(payload.settings).length === 0) {
    errors.settings = 'Banner settings cannot be empty.';
  }

  if (!payload.images || payload.images.length === 0) {
    errors.images = 'At least one image is required.';
  }

  payload.images.forEach((img) => {
    const files = payload.fileMap.get(img.id);
    const hasExistingDesktop = Boolean(img.existingDesktopPath);
    if (!files?.desktop && !(isUpdate && hasExistingDesktop)) {
      errors[`image_${img.id}_desktop`] =
        `Image #${img.displayOrder} ("${img.label || 'untitled'}"): desktop image file is required.`;
    }
    if (img.mobileEnabled && !files?.mobile && !(isUpdate && img.existingMobilePath)) {
      errors[`image_${img.id}_mobile`] =
        `Image #${img.displayOrder} ("${img.label || 'untitled'}"): mobile image is enabled but file is missing.`;
    }
  });

  return Object.keys(errors).length > 0 ? errors : null;
}

// ─── Build FormData ───────────────────────────────────────────────────────────

function buildFormData(payload: BannerSubmitPayload, id?: number | string): FormData {
  const form = new FormData();

  if (id !== undefined) form.append('id', String(id));
  form.append('bannerType', payload.bannerType);
  form.append('settings', JSON.stringify(payload.settings));
  form.append('images', JSON.stringify(payload.images));

  payload.images.forEach((img) => {
    const files = payload.fileMap.get(img.id);
    if (files?.desktop) {
      form.append(`image_desktop_${img.id}`, files.desktop, files.desktop.name);
    }
    if (img.mobileEnabled && files?.mobile) {
      form.append(`image_mobile_${img.id}`, files.mobile, files.mobile.name);
    }
  });

  return form;
}

// ─── Submit Banner ─────────────────────────────────────────────────────────────
// POST /v1/banner  (multipart/form-data)

export const submitBanner = async (
  payload: BannerSubmitPayload,
): Promise<BannerSubmitResult> => {
  const fieldErrors = validatePayload(payload);
  if (fieldErrors) return { success: false, error: 'Validation failed.', fieldErrors };

  try {
    const response = await globalApi.post('/banner', buildFormData(payload), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return { success: true, data: response.data };
  } catch (error: any) {
    const msg = error?.response?.data?.message ?? error?.message ?? 'Network error.';
    console.error('submitBanner error:', error?.response?.data || error.message);
    return { success: false, error: msg, fieldErrors: error?.response?.data?.errors };
  }
};

// ─── Update Banner ─────────────────────────────────────────────────────────────
// PUT /v1/banner  (multipart/form-data) — id goes inside FormData

export const updateBanner = async (
  id: number | string,
  payload: BannerSubmitPayload,
  isUpdate = true,
): Promise<BannerSubmitResult> => {
  const fieldErrors = validatePayload(payload, isUpdate);
  if (fieldErrors) return { success: false, error: 'Validation failed.', fieldErrors };

  try {
    const response = await globalApi.put('/banner', buildFormData(payload, id), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return { success: true, data: response.data };
  } catch (error: any) {
    const msg = error?.response?.data?.message ?? error?.message ?? 'Network error.';
    console.error('updateBanner error:', error?.response?.data || error.message);
    return { success: false, error: msg, fieldErrors: error?.response?.data?.errors };
  }
};

// ─── Get All Banners ───────────────────────────────────────────────────────────
// GET /v1/banner?bannerType=grid&page=1&pageSize=20

export const getAllBanners = async (
  bannerType?: BannerType,
  page = 1,
  pageSize = 50,
) => {
  const response = await globalApi.get('/banner', {
    params: { bannerType, page, pageSize },
  });
  return response.data;
};

// ─── Get Banner by ID ──────────────────────────────────────────────────────────
// GET /v1/banner/{bannerId}

export const getBannerById = async (id: number | string) => {
  const response = await globalApi.get(`/banner/${id}`);
  return response.data;
};

// ─── Save Draft ────────────────────────────────────────────────────────────────
// No backend endpoint — saves to localStorage only

export const saveBannerDraft = async (
  bannerType: BannerType,
  settings: AdminGridSettings | AdminCategorySettings | AdminSliderSettings,
  images: BannerImageMeta[],
): Promise<{ success: boolean }> => {
  try {
    localStorage.setItem('bw_draft', JSON.stringify({ bannerType, settings, images }));
    return { success: true };
  } catch {
    return { success: false };
  }
};

// ─── Toggle Active + Update Display Order ─────────────────────────────────────
// PATCH /v1/banner?ID=2&ACTIVE=Y&DISPLAYORDER=1
//
// All three params are optional on the backend:
//   ACTIVE        — omit to keep current status unchanged
//   DISPLAYORDER  — omit to keep current order unchanged
//
// Usage examples:
//   toggleBannerActive(2, "Y")           → publish only
//   toggleBannerActive(2, "D")           → unpublish only
//   toggleBannerActive(2, "Y", 3)        → publish + set order to 3
//   toggleBannerActive(2, undefined, 3)  → set order only (keep active as-is)
//
// NOTE: backend @RequestParam(required=false) means passing undefined will
// omit the param entirely from the query string, so no value is overwritten.

export const toggleBannerActive = async (
  id: number | string,
  active?: "Y" | "D" | "N",
  displayOrder?: number,
  showApp?: boolean,
  showMobile?: boolean,
  showDesktop?: boolean
): Promise<{ success: boolean; data?: Record<string, unknown>; error?: string }> => {
  try {
    const body: Record<string, string | number | boolean> = {
      id: id,
    };

    if (active !== undefined) body.active = active;
    if (displayOrder !== undefined) body.displayOrder = displayOrder;
    if (showApp !== undefined) body.showApp = showApp;
    if (showMobile !== undefined) body.showMobile = showMobile;
    if (showDesktop !== undefined) body.showDesktop = showDesktop;

    console.log(body,'body for patch request')

    const response = await globalApi.patch("/banner", body);

    return {
      success: true,
      data: response.data,
    };
  } catch (error: any) {
    const msg =
      error?.response?.data?.message ??
      error?.message ??
      "Network error.";

    return {
      success: false,
      error: msg,
    };
  }
};

// ─── Reorder Banners (bulk) ────────────────────────────────────────────────────
// POST /v1/banner/reorder
// Body: [{ id: 1, displayOrder: 1 }, { id: 2, displayOrder: 2 }, ...]
//
// Use this for drag-and-drop reorder of multiple banners at once.

export const reorderBanners = async (
  orders: { id: number; displayOrder: number }[],
): Promise<{ success: boolean; error?: string }> => {
  try {
    await globalApi.post('/banner/reorder', orders);
    return { success: true };
  } catch (error: any) {
    const msg = error?.response?.data?.message ?? error?.message ?? 'Network error.';
    return { success: false, error: msg };
  }
};

// ─── Delete Banner ─────────────────────────────────────────────────────────────
// DELETE /v1/banner/delete?id=2

export const deleteBanner = async (
  id: number | string,
): Promise<{ success: boolean; error?: string }> => {
  try {
    await globalApi.delete('/banner/delete', { params: { id } });
    return { success: true };
  } catch (error: any) {
    const msg = error?.response?.data?.message ?? error?.message ?? 'Network error.';
    console.error('deleteBanner error:', error?.response?.data || error.message);
    return { success: false, error: msg };
  }
};