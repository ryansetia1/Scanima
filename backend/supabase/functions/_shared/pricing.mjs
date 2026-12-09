// Harga per panggilan, dipakai eval untuk melaporkan biaya dan dipakai produksi
// untuk mengisi generations.cost_usd_estimate — yang menjadi dasar spend cap
// harian. Kalau eval dan produksi punya angka berbeda, cap-nya menjaga batas
// yang salah, jadi tabelnya satu.

// Estimasi, bukan angka resmi: Replicate tidak mencantumkan harga per token untuk
// wrapper Gemini, jadi ini hitungan dari harga Google gemini-2.5-flash
// ($0.30/1M input, $2.50/1M output) dengan ~4,3k token input (system prompt +
// skema + satu gambar 1024px) dan ~700 token output.
export const BIAYA_VISION_USD = 0.003;

/**
 * GPT Image 2 ditagih per token, jadi tidak ada harga tetap. Dua run medium
 * nyata memberi $0.068 dan $0.072 termasuk prompt + foto, jadi $0.07 lebih jujur
 * daripada mengutip biaya output $0.053 saja. nano-banana-pro punya harga tetap
 * dan hanya untuk rollback/A-B. nano-banana-2-lite tercantum $0.034 per output
 * image pada snapshot Replicate 13 Agustus 2026.
 */
/**
 * Model image yang memakai skema input GPT Image (input_images, aspect_ratio
 * piksel, quality, background). Satu daftar supaya empat function dan webhook
 * tidak punya definisi "model GPT Image" yang berbeda.
 */
export const GPT_IMAGE_MODELS = new Set([
  "openai/gpt-image-2",
  "openai/gpt-image-2.5-flare",
  "openai/gpt-image-2.6-flare",
]);
export const isGptImageModel = (model) => GPT_IMAGE_MODELS.has(model);

/**
 * Pilihan model dari client (menu Settings, untuk uji coba). Hanya anggota
 * allowlist yang diterima, jadi client tidak bisa menyuruh server memanggil
 * model arbitrer; biaya model terpilih tetap lewat biayaGambarUsd, jadi spend
 * cap menghitungnya. Nilai asing diabaikan, bukan ditolak.
 * ponytail: tanpa gerbang staff — siapa pun boleh memilih di antara tiga model
 * ini. Tambahkan cek staff_accounts kalau picker ikut ke build publik.
 */
export function resolveImageModel(requested, configured) {
  return typeof requested === "string" && GPT_IMAGE_MODELS.has(requested)
    ? requested
    : configured;
}

export function biayaGambarUsd(model, quality = "medium") {
  if (model === "google/nano-banana-2-lite") return 0.034;
  // Snapshot Replicate 9 Desember 2026: 2.5-flare low $0.012, medium $0.047,
  // high $0.128. Medium dibulatkan ke $0.07 supaya spend cap tetap konservatif
  // seperti gpt-image-2.
  if (model === "openai/gpt-image-2.5-flare") {
    if (quality === "high") return 0.128;
    if (quality === "low") return 0.012;
    return 0.07;
  }
  // 2.6-flare, harga tetap per gambar pada snapshot yang sama:
  // low $0.05, medium $0.09, high $0.128.
  if (model === "openai/gpt-image-2.6-flare") {
    if (quality === "high") return 0.128;
    if (quality === "low") return 0.05;
    return 0.09;
  }
  if (model !== "openai/gpt-image-2") return 0.134;
  if (quality === "high") return 0.23;
  if (quality === "low") return 0.02;
  return 0.07;
}
