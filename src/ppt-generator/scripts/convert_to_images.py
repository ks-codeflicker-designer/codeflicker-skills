#!/usr/bin/env python3
"""
PPT 转图片工具
将 PowerPoint 文件转换为 JPEG 图片，用于视觉检查
"""

import sys
import os
import subprocess
from pathlib import Path


def pptx_to_images(pptx_path, output_dir=None, dpi=150):
    """
    将 PPTX 文件转换为图片
    
    Args:
        pptx_path: PPTX 文件路径
        output_dir: 输出目录（默认为当前目录）
        dpi: 分辨率（默认 150）
    
    Returns:
        生成的图片文件列表
    """
    pptx_path = Path(pptx_path)
    if not pptx_path.exists():
        print(f"❌ 文件不存在: {pptx_path}")
        return []
    
    if output_dir is None:
        output_dir = pptx_path.parent
    else:
        output_dir = Path(output_dir)
        output_dir.mkdir(parents=True, exist_ok=True)
    
    # 步骤 1: 转换为 PDF
    pdf_path = output_dir / f"{pptx_path.stem}.pdf"
    print(f"📄 转换为 PDF: {pdf_path}")
    
    try:
        # 使用 LibreOffice 转换
        subprocess.run([
            'soffice',
            '--headless',
            '--convert-to', 'pdf',
            '--outdir', str(output_dir),
            str(pptx_path)
        ], check=True, capture_output=True)
    except subprocess.CalledProcessError as e:
        print(f"❌ PDF 转换失败: {e.stderr.decode()}")
        return []
    except FileNotFoundError:
        print("❌ 未找到 LibreOffice (soffice)")
        print("   请安装: brew install libreoffice (macOS)")
        print("           apt-get install libreoffice (Ubuntu)")
        return []
    
    if not pdf_path.exists():
        print("❌ PDF 文件未生成")
        return []
    
    # 步骤 2: PDF 转图片
    print(f"🖼️  生成图片 (DPI={dpi})...")
    
    output_prefix = output_dir / f"{pptx_path.stem}-slide"
    
    try:
        subprocess.run([
            'pdftoppm',
            '-jpeg',
            '-r', str(dpi),
            str(pdf_path),
            str(output_prefix)
        ], check=True, capture_output=True)
    except subprocess.CalledProcessError as e:
        print(f"❌ 图片转换失败: {e.stderr.decode()}")
        return []
    except FileNotFoundError:
        print("❌ 未找到 pdftoppm (Poppler)")
        print("   请安装: brew install poppler (macOS)")
        print("           apt-get install poppler-utils (Ubuntu)")
        return []
    
    # 查找生成的图片
    image_files = sorted(output_dir.glob(f"{pptx_path.stem}-slide-*.jpg"))
    
    if not image_files:
        print("❌ 未生成图片文件")
        return []
    
    print(f"✅ 已生成 {len(image_files)} 张图片:")
    for img in image_files:
        print(f"   {img.name}")
    
    # 可选：删除临时 PDF
    # pdf_path.unlink()
    
    return [str(f) for f in image_files]


def main():
    if len(sys.argv) < 2:
        print("用法: python convert_to_images.py <pptx_file> [output_dir] [dpi]")
        print("\n示例:")
        print("  python convert_to_images.py presentation.pptx")
        print("  python convert_to_images.py presentation.pptx images/")
        print("  python convert_to_images.py presentation.pptx images/ 200")
        sys.exit(1)
    
    pptx_path = sys.argv[1]
    output_dir = sys.argv[2] if len(sys.argv) > 2 else None
    dpi = int(sys.argv[3]) if len(sys.argv) > 3 else 150
    
    images = pptx_to_images(pptx_path, output_dir, dpi)
    
    if images:
        print(f"\n✨ 完成！共生成 {len(images)} 张图片")
    else:
        print("\n❌ 转换失败")
        sys.exit(1)


if __name__ == '__main__':
    main()
