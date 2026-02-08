#!/usr/bin/env python3
"""
提取 PPT 文本内容
使用 markitdown 提取 PPTX 文件中的文本内容
"""

import sys
from pathlib import Path


def extract_text(pptx_path, output_path=None):
    """
    提取 PPTX 文件中的文本
    
    Args:
        pptx_path: PPTX 文件路径
        output_path: 输出文件路径（可选）
    
    Returns:
        提取的文本内容
    """
    try:
        from markitdown import MarkItDown
    except ImportError:
        print("❌ 未安装 markitdown")
        print('   请安装: pip install "markitdown[pptx]"')
        sys.exit(1)
    
    pptx_path = Path(pptx_path)
    if not pptx_path.exists():
        print(f"❌ 文件不存在: {pptx_path}")
        sys.exit(1)
    
    print(f"📖 提取文本: {pptx_path}")
    
    # 提取文本
    md = MarkItDown()
    result = md.convert(str(pptx_path))
    text = result.text_content
    
    # 输出到文件或标准输出
    if output_path:
        output_path = Path(output_path)
        output_path.write_text(text, encoding='utf-8')
        print(f"✅ 已保存到: {output_path}")
    else:
        print("\n" + "="*60)
        print(text)
        print("="*60)
    
    return text


def main():
    if len(sys.argv) < 2:
        print("用法: python extract_text.py <pptx_file> [output_file]")
        print("\n示例:")
        print("  python extract_text.py presentation.pptx")
        print("  python extract_text.py presentation.pptx output.txt")
        sys.exit(1)
    
    pptx_path = sys.argv[1]
    output_path = sys.argv[2] if len(sys.argv) > 2 else None
    
    extract_text(pptx_path, output_path)


if __name__ == '__main__':
    main()
