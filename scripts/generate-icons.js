const sharp = require('sharp');
const fs = require('fs');
const svg2png = require('svg2png');

async function convertSvgToPng() {
  try {
    // 转换应用图标
    const iconSvg = fs.readFileSync('assets/icon.svg');
    const iconPng = await svg2png(iconSvg, { width: 1024, height: 1024 });
    fs.writeFileSync('assets/images/icon.png', iconPng);
    
    // 转换启动屏幕图标
    const splashSvg = fs.readFileSync('assets/splash.svg');
    const splashPng = await svg2png(splashSvg, { width: 400, height: 400 });
    fs.writeFileSync('assets/images/splash-icon.png', splashPng);
    
    // 转换媒体图标
    const mediaSvg = fs.readFileSync('assets/media-icon.svg');
    const mediaPng = await svg2png(mediaSvg, { width: 512, height: 512 });
    fs.writeFileSync('assets/images/media-icon.png', mediaPng);
    
    console.log('✅ SVG 图标转换成功！');
    
    // 生成 Android 适配图标
    const androidBg = sharp({
      create: {
        width: 1024,
        height: 1024,
        channels: 4,
        background: { r: 230, g: 244, b: 254, alpha: 1 }
      }
    });
    
    await androidBg
      .png()
      .toFile('assets/images/android-icon-background.png');
    
    // 生成 Android 前景图标（去除背景）
    const originalIconSvg = fs.readFileSync('assets/icon.svg', 'utf8');
    const modifiedSvg = originalIconSvg.replace(
      '<rect width="1024" height="1024" rx="180" fill="url(#bgGradient)"/>',
      ''
    );
    
    fs.writeFileSync('assets/temp-android-foreground.svg', modifiedSvg);
    
    await sharp('assets/temp-android-foreground.svg')
      .png()
      .resize(1024, 1024)
      .toFile('assets/images/android-icon-foreground.png');
    
    // 生成单色图标
    const monoSvg = `
    <svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="1024" height="1024" rx="180" fill="#000000"/>
      <g transform="translate(512, 512)">
        <path d="M -280 -120 C -280 -280, -120 -400, 0 -400 C 120 -400, 280 -280, 280 -120" 
              stroke="#ffffff" stroke-width="40" fill="none" stroke-linecap="round"/>
        <rect x="-320" y="-140" width="80" height="160" rx="20" fill="#ffffff"/>
        <rect x="240" y="-140" width="80" height="160" rx="20" fill="#ffffff"/>
        <g transform="translate(0, 80)">
          <ellipse cx="-60" cy="40" rx="25" ry="20" fill="#ffffff" opacity="0.8"/>
          <ellipse cx="60" cy="60" rx="25" ry="20" fill="#ffffff" opacity="0.8"/>
          <rect x="-35" y="-60" width="8" height="100" fill="#ffffff" opacity="0.8"/>
          <rect x="85" y="-40" width="8" height="100" fill="#ffffff" opacity="0.8"/>
          <rect x="-35" y="-60" width="120" height="12" fill="#ffffff" opacity="0.8"/>
        </g>
      </g>
    </svg>`;
    
    fs.writeFileSync('assets/temp-monochrome.svg', monoSvg);
    
    await sharp('assets/temp-monochrome.svg')
      .png()
      .resize(1024, 1024)
      .toFile('assets/images/android-icon-monochrome.png');
    
    // 生成 favicon
    await sharp('assets/images/icon.png')
      .resize(32, 32)
      .toFile('assets/images/favicon.png');
    
    // 清理临时文件
    fs.unlinkSync('assets/temp-android-foreground.svg');
    fs.unlinkSync('assets/temp-monochrome.svg');
    
    console.log('✅ 所有图标生成成功！');
    
  } catch (error) {
    console.error('❌ 转换失败:', error);
  }
}

convertSvgToPng();
