/**
 * Utility to render the authentic Raichuru Belaku Masthead onto an HTML5 Canvas.
 * This is attached at the top of downloaded article clippings and displayed as the primary site header.
 */

export const MASTHEAD_DETAILS = {
  kannadaTitleLeft: 'ರಾಯಚೂರು',
  kannadaTitleRight: 'ಬೆಳಕು',
  englishTitle: 'RAICHURU BELAKU',
  taglineKannada: 'ಕನ್ನಡ ದಿನಪತ್ರಿಕೆ',
  editor: 'ಸಂಪಾದಕರು : ಮಲ್ಲಿಕಾರ್ಜುನ ಅತ್ತನೂರು',
  prgiNo: 'PRGI NO:KNKAN/25/A3380',
  motto: 'ಇದು ಭರವಸೆಯ ಬೆಳಕು'
};

/**
 * Draws the complete Raichuru Belaku newspaper header onto a target HTML5 canvas context.
 * Returns the height consumed by the header.
 */
export function drawHeaderMastheadOnCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  pageNumber: number = 1,
  dateString: string = '01-08-2026'
): number {
  const headerHeight = Math.max(160, width * 0.18);
  const scale = width / 1000;

  // Background white fill
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, headerHeight);

  // Outer top border
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = Math.max(2, 3 * scale);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width, 0);
  ctx.stroke();

  // --- TOP ROW: Kannada Main Title & Sun Waves Logo ---
  const topY = 42 * scale;

  // Left Title "ರಾಯಚೂರು"
  ctx.fillStyle = '#DC2626'; // Deep vibrant red
  ctx.font = `bold ${Math.round(48 * scale)}px "Noto Serif Kannada", "Tunga", "Kedage", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(MASTHEAD_DETAILS.kannadaTitleLeft, width * 0.28, topY);

  // Center Sun Logo
  const logoCenterX = width * 0.5;
  const logoCenterY = topY - 5 * scale;
  const logoRadius = 22 * scale;

  // Sun rays
  ctx.fillStyle = '#F59E0B';
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.arc(
      logoCenterX + Math.cos(angle) * (logoRadius + 6 * scale),
      logoCenterY + Math.sin(angle) * (logoRadius + 6 * scale),
      3.5 * scale,
      0,
      2 * Math.PI
    );
    ctx.fill();
  }

  // Sun body
  ctx.beginPath();
  ctx.arc(logoCenterX, logoCenterY, logoRadius, 0, 2 * Math.PI);
  ctx.fillStyle = '#F59E0B';
  ctx.fill();

  // Blue Ocean Waves over sun
  ctx.fillStyle = '#1D4ED8';
  ctx.beginPath();
  ctx.ellipse(
    logoCenterX,
    logoCenterY + 12 * scale,
    logoRadius + 8 * scale,
    10 * scale,
    0,
    0,
    Math.PI
  );
  ctx.fill();

  ctx.fillStyle = '#2563EB';
  ctx.beginPath();
  ctx.ellipse(
    logoCenterX,
    logoCenterY + 16 * scale,
    logoRadius + 10 * scale,
    8 * scale,
    0,
    0,
    Math.PI
  );
  ctx.fill();

  // Right Title "ಬೆಳಕು"
  ctx.fillStyle = '#DC2626';
  ctx.font = `bold ${Math.round(48 * scale)}px "Noto Serif Kannada", "Tunga", "Kedage", serif`;
  ctx.textAlign = 'center';
  ctx.fillText(MASTHEAD_DETAILS.kannadaTitleRight, width * 0.72, topY);

  // --- MIDDLE ROW: Two-tone Red and Blue Polygon Banners ---
  const bannerY = 82 * scale;
  const bannerHeight = 36 * scale;

  // Left Red Trapezoid / Polygon Banner
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.moveTo(15 * scale, bannerY);
  ctx.lineTo(width * 0.54, bannerY);
  ctx.lineTo(width * 0.50, bannerY + bannerHeight);
  ctx.lineTo(15 * scale, bannerY + bannerHeight);
  ctx.closePath();
  ctx.fill();

  // "RAICHURU BELAKU" White Text inside Red Banner
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `black ${Math.round(22 * scale)}px "Arial Black", "Impact", sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText('RAICHURU BELAKU', 35 * scale, bannerY + bannerHeight / 2 + 2 * scale);

  // Right Dark Blue Polygon Banner
  ctx.fillStyle = '#1E3A8A';
  ctx.beginPath();
  ctx.moveTo(width * 0.53, bannerY);
  ctx.lineTo(width - 15 * scale, bannerY);
  ctx.lineTo(width - 15 * scale, bannerY + bannerHeight);
  ctx.lineTo(width * 0.49, bannerY + bannerHeight);
  ctx.closePath();
  ctx.fill();

  // "ಕನ್ನಡ ದಿನಪತ್ರಿಕೆ" White Text inside Blue Banner
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.round(18 * scale)}px "Noto Sans Kannada", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('ಕನ್ನಡ ದಿನಪತ್ರಿಕೆ', width * 0.75, bannerY + bannerHeight / 2 + 2 * scale);

  // --- BOTTOM SUB-BAR: Editor, PRGI, Tagline info ---
  const subBarY = 132 * scale;
  ctx.fillStyle = '#1E3A8A';
  ctx.font = `bold ${Math.round(13 * scale)}px "Noto Sans Kannada", sans-serif`;

  // Left: Editor Name
  ctx.textAlign = 'left';
  ctx.fillText(MASTHEAD_DETAILS.editor, 20 * scale, subBarY);

  // Middle: PRGI Registration Number
  ctx.textAlign = 'center';
  ctx.fillText(MASTHEAD_DETAILS.prgiNo, width * 0.5, subBarY);

  // Right: Motto
  ctx.textAlign = 'right';
  ctx.fillText(MASTHEAD_DETAILS.motto, width - 20 * scale, subBarY);

  // Bottom Divider Line
  ctx.strokeStyle = '#2563EB';
  ctx.lineWidth = Math.max(2, 3 * scale);
  ctx.beginPath();
  ctx.moveTo(0, headerHeight - 2);
  ctx.lineTo(width, headerHeight - 2);
  ctx.stroke();

  ctx.restore();
  return headerHeight;
}

/**
 * Helper that builds a standalone SVG Data URL representing the exact masthead image.
 */
export function getHeaderMastheadSvgDataUrl(width = 900, height = 160): string {
  const svgString = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 180" width="100%" height="100%">
      <rect width="1000" height="180" fill="#FFFFFF"/>
      <line x1="0" y1="2" x2="1000" y2="2" stroke="#0F172A" stroke-width="4"/>
      
      <!-- Kannada Main Title Left -->
      <text x="280" y="55" font-family="'Noto Serif Kannada', 'Tunga', serif" font-weight="900" font-size="54" fill="#DC2626" text-anchor="middle">
        ರಾಯಚೂರು
      </text>

      <!-- Sun & Waves Logo Center -->
      <g transform="translate(500, 42)">
        <circle cx="0" cy="0" r="26" fill="#F59E0B"/>
        <!-- Rays -->
        <circle cx="0" cy="-34" r="4" fill="#F59E0B"/>
        <circle cx="24" cy="-24" r="4" fill="#F59E0B"/>
        <circle cx="34" cy="0" r="4" fill="#F59E0B"/>
        <circle cx="24" cy="24" r="4" fill="#F59E0B"/>
        <circle cx="-24" cy="-24" r="4" fill="#F59E0B"/>
        <circle cx="-34" cy="0" r="4" fill="#F59E0B"/>
        <circle cx="-24" cy="24" r="4" fill="#F59E0B"/>

        <!-- Ocean Waves -->
        <path d="M -35 10 Q 0 -10 35 10 Q 0 30 -35 10 Z" fill="#1D4ED8"/>
        <path d="M -38 18 Q 0 -2 38 18 Q 0 38 -38 18 Z" fill="#2563EB"/>
      </g>

      <!-- Kannada Main Title Right -->
      <text x="720" y="55" font-family="'Noto Serif Kannada', 'Tunga', serif" font-weight="900" font-size="54" fill="#DC2626" text-anchor="middle">
        ಬೆಳಕು
      </text>

      <!-- Middle Two-Tone Banners -->
      <g transform="translate(0, 80)">
        <!-- Red Polygon Banner Left -->
        <polygon points="15,0 540,0 500,42 15,42" fill="#DC2626"/>
        <text x="35" y="29" font-family="'Arial Black', sans-serif" font-weight="900" font-size="24" fill="#FFFFFF">
          RAICHURU BELAKU
        </text>

        <!-- Blue Polygon Banner Right -->
        <polygon points="530,0 985,0 985,42 490,42" fill="#1E3A8A"/>
        <text x="740" y="29" font-family="'Noto Sans Kannada', sans-serif" font-weight="700" font-size="20" fill="#FFFFFF" text-anchor="middle">
          ಕನ್ನಡ ದಿನಪತ್ರಿಕೆ
        </text>
      </g>

      <!-- Bottom Sub-Bar -->
      <g transform="translate(0, 155)">
        <text x="20" y="0" font-family="'Noto Sans Kannada', sans-serif" font-weight="700" font-size="14" fill="#1E3A8A" text-anchor="start">
          ಸಂಪಾದಕರು : ಮಲ್ಲಿಕಾರ್ಜುನ ಅತ್ತನೂರು
        </text>
        <text x="500" y="0" font-family="sans-serif" font-weight="700" font-size="14" fill="#1E3A8A" text-anchor="middle">
          PRGI NO:KNKAN/25/A3380
        </text>
        <text x="980" y="0" font-family="'Noto Sans Kannada', sans-serif" font-weight="700" font-size="14" fill="#1E3A8A" text-anchor="end">
          ಇದು ಭರವಸೆಯ ಬೆಳಕು
        </text>
      </g>

      <!-- Bottom Accent Line -->
      <line x1="0" y1="178" x2="1000" y2="178" stroke="#2563EB" stroke-width="4"/>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
}
