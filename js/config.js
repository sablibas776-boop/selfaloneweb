// ============================================================================
// STANDALONE STORE - SUPABASE CONNECTION CONFIG
// Replace url & anonKey with the Client's own Supabase Project credentials,
// OR connect directly inside Admin Panel -> Central Brain.
// ============================================================================
export const SUPABASE_CONFIG = {
  url: 'https://wzskqehevsiswvvambqw.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind6c2txZWhldnNpc3d2dmFtYnF3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgyODA4NDcsImV4cCI6MjExMzg1Njg0N30.tNedJcE-SRH2hxxho7o9TFX8LoZaeX25TsvPW0_m11Q'
};

export const CURRENCIES = [
  { code: 'PKR', symbol: 'Rs.', rate: 1, label: 'PKR (Rs.)' },
  { code: 'USD', symbol: '$', rate: 0.0036, label: 'USD ($)' },
  { code: 'EUR', symbol: '€', rate: 0.0033, label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', rate: 0.0028, label: 'GBP (£)' },
  { code: 'AED', symbol: 'AED ', rate: 0.0132, label: 'AED' },
  { code: 'SAR', symbol: 'SAR ', rate: 0.0135, label: 'SAR' }
];

export function processImageFile(file, maxDim = 1080) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected'));
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/webp', 0.85));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function formatPrice(amount, settings) {
  const rate = Number(settings?.exchange_rate || 1);
  const symbol = settings?.currency_symbol || 'Rs.';
  const converted = Number(amount || 0) * rate;
  if (settings?.currency === 'PKR') {
    return `${symbol} ${Math.round(converted).toLocaleString()}`;
  }
  return `${symbol}${converted.toFixed(2)}`;
}
