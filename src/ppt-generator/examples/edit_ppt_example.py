"""
使用 python-pptx 编辑现有 PPT 的示例
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
import os


def edit_template_example():
    """示例：使用模板变量替换"""
    
    # 假设你有一个包含占位符的模板文件
    # 如果没有，先创建一个简单的演示文稿
    if not os.path.exists('template.pptx'):
        create_simple_template()
    
    # 打开模板
    pres = Presentation('template.pptx')
    
    # 定义替换规则
    replacements = {
        "{{TITLE}}": "2025年度报告",
        "{{DATE}}": "2025-02-08",
        "{{COMPANY}}": "示例公司",
        "{{REVENUE}}": "$2.5M",
        "{{GROWTH}}": "+35%"
    }
    
    # 遍历所有幻灯片和形状，替换文本
    for slide in pres.slides:
        for shape in slide.shapes:
            if shape.has_text_frame:
                for paragraph in shape.text_frame.paragraphs:
                    for run in paragraph.runs:
                        for old, new in replacements.items():
                            if old in run.text:
                                run.text = run.text.replace(old, new)
    
    # 保存修改后的文件
    pres.save('edited_presentation.pptx')
    print("✅ 已生成: edited_presentation.pptx")


def create_simple_template():
    """创建一个简单的模板文件"""
    pres = Presentation()
    pres.slide_width = Inches(10)
    pres.slide_height = Inches(5.625)
    
    # 添加标题幻灯片
    title_slide_layout = pres.slide_layouts[0]
    slide = pres.slides.add_slide(title_slide_layout)
    title = slide.shapes.title
    subtitle = slide.placeholders[1]
    
    title.text = "{{TITLE}}"
    subtitle.text = "{{COMPANY}} | {{DATE}}"
    
    # 添加内容幻灯片
    bullet_layout = pres.slide_layouts[1]
    slide2 = pres.slides.add_slide(bullet_layout)
    shapes = slide2.shapes
    
    title_shape = shapes.title
    body_shape = shapes.placeholders[1]
    
    title_shape.text = "关键指标"
    
    tf = body_shape.text_frame
    tf.text = "总收入: {{REVENUE}}"
    
    p = tf.add_paragraph()
    p.text = "增长率: {{GROWTH}}"
    p.level = 0
    
    pres.save('template.pptx')
    print("✅ 已创建模板: template.pptx")


def add_slide_with_content():
    """示例：添加新幻灯片并添加内容"""
    pres = Presentation()
    
    # 使用空白布局
    blank_layout = pres.slide_layouts[6]
    slide = pres.slides.add_slide(blank_layout)
    
    # 添加背景色（通过添加全屏矩形）
    background = slide.shapes.add_shape(
        1,  # 矩形
        0, 0,
        pres.slide_width,
        pres.slide_height
    )
    background.fill.solid()
    background.fill.fore_color.rgb = (245, 247, 250)
    background.line.color.rgb = (245, 247, 250)
    
    # 添加标题
    left = Inches(0.5)
    top = Inches(0.5)
    width = Inches(9)
    height = Inches(1)
    
    title_box = slide.shapes.add_textbox(left, top, width, height)
    text_frame = title_box.text_frame
    text_frame.text = "新添加的幻灯片"
    
    paragraph = text_frame.paragraphs[0]
    paragraph.alignment = PP_ALIGN.CENTER
    run = paragraph.runs[0]
    run.font.size = Pt(36)
    run.font.bold = True
    run.font.name = 'Arial'
    
    # 添加项目符号列表
    left = Inches(1)
    top = Inches(2)
    width = Inches(8)
    height = Inches(3)
    
    bullet_box = slide.shapes.add_textbox(left, top, width, height)
    tf = bullet_box.text_frame
    tf.text = "第一个要点"
    
    p = tf.add_paragraph()
    p.text = "第二个要点"
    p.level = 0
    
    p = tf.add_paragraph()
    p.text = "第三个要点"
    p.level = 0
    
    # 设置字体
    for paragraph in tf.paragraphs:
        for run in paragraph.runs:
            run.font.size = Pt(18)
            run.font.name = 'Arial'
    
    pres.save('new_content.pptx')
    print("✅ 已生成: new_content.pptx")


def extract_and_print_text():
    """示例：提取 PPT 中的所有文本"""
    if not os.path.exists('template.pptx'):
        create_simple_template()
    
    pres = Presentation('template.pptx')
    
    print("\n" + "=" * 60)
    print("PPT 文本内容:")
    print("=" * 60)
    
    for i, slide in enumerate(pres.slides):
        print(f"\n--- 幻灯片 {i+1} ---")
        for shape in slide.shapes:
            if shape.has_text_frame:
                for paragraph in shape.text_frame.paragraphs:
                    text = ' '.join(run.text for run in paragraph.runs)
                    if text.strip():
                        print(f"  {text}")
    
    print("=" * 60)


if __name__ == '__main__':
    print("Python-PPTX 示例\n")
    
    print("1. 创建模板文件...")
    create_simple_template()
    
    print("\n2. 编辑模板（替换变量）...")
    edit_template_example()
    
    print("\n3. 添加新幻灯片...")
    add_slide_with_content()
    
    print("\n4. 提取文本...")
    extract_and_print_text()
    
    print("\n✨ 所有示例已完成！")
