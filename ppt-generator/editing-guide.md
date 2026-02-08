# 编辑现有 PPT 指南

本指南介绍如何使用 Python 和开源工具编辑现有的 PowerPoint 文件。

---

## 方法概览

| 方法 | 适用场景 | 复杂度 |
|------|----------|--------|
| **python-pptx** | 简单文本/表格修改 | 低 |
| **XML 直接编辑** | 精细控制、批量操作 | 中 |
| **混合方案** | 复杂需求 | 高 |

---

## 方法一：使用 python-pptx

### 安装

```bash
pip install python-pptx
```

### 读取和修改文本

```python
from pptx import Presentation

# 打开现有文件
pres = Presentation('template.pptx')

# 遍历所有幻灯片
for slide in pres.slides:
    for shape in slide.shapes:
        if shape.has_text_frame:
            for paragraph in shape.text_frame.paragraphs:
                for run in paragraph.runs:
                    # 替换文本
                    if "{{TITLE}}" in run.text:
                        run.text = run.text.replace("{{TITLE}}", "2025年度报告")

# 保存修改
pres.save('output.pptx')
```

### 添加新幻灯片

```python
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN

# 添加空白幻灯片
blank_layout = pres.slide_layouts[6]  # 6 = 空白布局
slide = pres.slides.add_slide(blank_layout)

# 添加文本框
left = Inches(1)
top = Inches(2)
width = Inches(8)
height = Inches(1)

textbox = slide.shapes.add_textbox(left, top, width, height)
text_frame = textbox.text_frame
text_frame.text = "新添加的文本"

# 设置字体样式
paragraph = text_frame.paragraphs[0]
paragraph.alignment = PP_ALIGN.CENTER
run = paragraph.runs[0]
run.font.size = Pt(24)
run.font.bold = True
run.font.name = 'Arial'
```

### 修改表格

```python
# 查找表格
for shape in slide.shapes:
    if shape.has_table:
        table = shape.table
        
        # 修改单元格内容
        table.cell(0, 0).text = "标题1"
        table.cell(0, 1).text = "标题2"
        
        # 设置单元格样式
        cell = table.cell(1, 1)
        cell.text = "数据"
        cell.fill.solid()
        cell.fill.fore_color.rgb = RGBColor(220, 230, 241)
```

### 替换图片

```python
from pptx.util import Inches

# 删除旧图片并添加新图片
for slide in pres.slides:
    for shape in slide.shapes:
        if shape.shape_type == 13:  # 13 = 图片
            # 记录位置和大小
            left = shape.left
            top = shape.top
            width = shape.width
            height = shape.height
            
            # 删除旧图片
            sp = shape.element
            sp.getparent().remove(sp)
            
            # 添加新图片
            slide.shapes.add_picture(
                'new_image.png',
                left, top, width, height
            )
```

---

## 方法二：XML 直接编辑

适用于需要批量修改或 python-pptx 不支持的操作。

### 解压 PPTX 文件

PPTX 文件本质上是 ZIP 压缩包。

```python
import zipfile
import os
import shutil

def unpack_pptx(pptx_path, output_dir):
    """解压 PPTX 文件"""
    if os.path.exists(output_dir):
        shutil.rmtree(output_dir)
    
    with zipfile.ZipFile(pptx_path, 'r') as zip_ref:
        zip_ref.extractall(output_dir)
    
    print(f"✅ 已解压到: {output_dir}")

# 使用
unpack_pptx('template.pptx', 'unpacked/')
```

### 文件结构

```
unpacked/
├── [Content_Types].xml
├── _rels/
│   └── .rels
├── docProps/
│   ├── app.xml
│   └── core.xml
└── ppt/
    ├── presentation.xml      # 演示文稿元数据
    ├── slides/
    │   ├── slide1.xml        # 第一张幻灯片
    │   ├── slide2.xml
    │   └── _rels/
    ├── slideLayouts/
    ├── slideMasters/
    └── theme/
```

### 修改幻灯片内容

```python
import xml.etree.ElementTree as ET

# 命名空间
namespaces = {
    'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
    'p': 'http://schemas.openxmlformats.org/presentationml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
}

# 解析 XML
tree = ET.parse('unpacked/ppt/slides/slide1.xml')
root = tree.getroot()

# 查找所有文本元素
for t_elem in root.findall('.//a:t', namespaces):
    if t_elem.text and "{{PLACEHOLDER}}" in t_elem.text:
        t_elem.text = t_elem.text.replace("{{PLACEHOLDER}}", "实际内容")

# 保存修改
tree.write('unpacked/ppt/slides/slide1.xml', 
           encoding='utf-8', 
           xml_declaration=True)
```

### 批量替换文本

```python
def replace_text_in_slides(unpacked_dir, replacements):
    """
    批量替换幻灯片中的文本
    
    Args:
        unpacked_dir: 解压后的目录
        replacements: dict, 如 {"{{NAME}}": "张三", "{{DATE}}": "2025-02-08"}
    """
    slides_dir = os.path.join(unpacked_dir, 'ppt', 'slides')
    
    for filename in os.listdir(slides_dir):
        if filename.endswith('.xml'):
            filepath = os.path.join(slides_dir, filename)
            tree = ET.parse(filepath)
            root = tree.getroot()
            
            # 查找所有文本节点
            for t_elem in root.findall('.//a:t', namespaces):
                if t_elem.text:
                    for old, new in replacements.items():
                        t_elem.text = t_elem.text.replace(old, new)
            
            tree.write(filepath, encoding='utf-8', xml_declaration=True)
    
    print(f"✅ 已替换 {len(replacements)} 个占位符")

# 使用
replace_text_in_slides('unpacked/', {
    "{{YEAR}}": "2025",
    "{{COMPANY}}": "Acme Corp",
    "{{REVENUE}}": "$1.2M"
})
```

### 重新打包为 PPTX

```python
def pack_pptx(unpacked_dir, output_path):
    """将修改后的文件重新打包为 PPTX"""
    with zipfile.ZipFile(output_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(unpacked_dir):
            for file in files:
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, unpacked_dir)
                zipf.write(file_path, arcname)
    
    print(f"✅ 已生成: {output_path}")

# 使用
pack_pptx('unpacked/', 'output.pptx')
```

---

## 完整工作流示例

### 模板变量替换

```python
from pptx import Presentation
import zipfile
import os
import shutil
import xml.etree.ElementTree as ET

class PPTXEditor:
    def __init__(self, template_path):
        self.template_path = template_path
        self.namespaces = {
            'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
            'p': 'http://schemas.openxmlformats.org/presentationml/2006/main'
        }
    
    def replace_variables(self, variables, output_path):
        """
        替换模板中的变量
        
        Args:
            variables: dict, 如 {"{{TITLE}}": "实际标题"}
            output_path: 输出文件路径
        """
        # 1. 解压
        temp_dir = 'temp_pptx_edit'
        self._unpack(self.template_path, temp_dir)
        
        # 2. 替换文本
        slides_dir = os.path.join(temp_dir, 'ppt', 'slides')
        for filename in os.listdir(slides_dir):
            if filename.endswith('.xml'):
                filepath = os.path.join(slides_dir, filename)
                self._replace_in_file(filepath, variables)
        
        # 3. 重新打包
        self._pack(temp_dir, output_path)
        
        # 4. 清理临时文件
        shutil.rmtree(temp_dir)
        
        print(f"✅ 已生成: {output_path}")
    
    def _unpack(self, pptx_path, output_dir):
        if os.path.exists(output_dir):
            shutil.rmtree(output_dir)
        with zipfile.ZipFile(pptx_path, 'r') as zip_ref:
            zip_ref.extractall(output_dir)
    
    def _replace_in_file(self, filepath, replacements):
        tree = ET.parse(filepath)
        root = tree.getroot()
        
        for t_elem in root.findall('.//a:t', self.namespaces):
            if t_elem.text:
                for old, new in replacements.items():
                    t_elem.text = t_elem.text.replace(old, new)
        
        tree.write(filepath, encoding='utf-8', xml_declaration=True)
    
    def _pack(self, unpacked_dir, output_path):
        with zipfile.ZipFile(output_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for root, dirs, files in os.walk(unpacked_dir):
                for file in files:
                    file_path = os.path.join(root, file)
                    arcname = os.path.relpath(file_path, unpacked_dir)
                    zipf.write(file_path, arcname)

# 使用示例
editor = PPTXEditor('template.pptx')
editor.replace_variables({
    "{{TITLE}}": "2025年Q1财报",
    "{{DATE}}": "2025-02-08",
    "{{REVENUE}}": "$2.5M",
    "{{GROWTH}}": "+35%"
}, 'Q1_report.pptx')
```

---

## 高级技巧

### 复制幻灯片

```python
from pptx import Presentation

def duplicate_slide(pres, slide_index):
    """复制指定索引的幻灯片"""
    source_slide = pres.slides[slide_index]
    
    # 获取源幻灯片的布局
    blank_layout = source_slide.slide_layout
    
    # 创建新幻灯片
    new_slide = pres.slides.add_slide(blank_layout)
    
    # 复制所有形状
    for shape in source_slide.shapes:
        el = shape.element
        newel = copy.deepcopy(el)
        new_slide.shapes._spTree.insert_element_before(newel, 'p:extLst')
    
    return new_slide

# 使用
pres = Presentation('template.pptx')
duplicate_slide(pres, 0)  # 复制第一张幻灯片
pres.save('output.pptx')
```

### 删除幻灯片

```python
from pptx import Presentation

def delete_slide(pres, slide_index):
    """删除指定索引的幻灯片"""
    rId = pres.slides._sldIdLst[slide_index].rId
    pres.part.drop_rel(rId)
    del pres.slides._sldIdLst[slide_index]

# 使用
pres = Presentation('template.pptx')
delete_slide(pres, 2)  # 删除第三张幻灯片
pres.save('output.pptx')
```

### 添加备注

```python
from pptx import Presentation

pres = Presentation('template.pptx')
slide = pres.slides[0]

# 添加备注
notes_slide = slide.notes_slide
text_frame = notes_slide.notes_text_frame
text_frame.text = "这是演讲者备注内容"

pres.save('output.pptx')
```

---

## 常见问题

### Q: 为什么修改后文件损坏？

**A:** 检查以下几点：
1. XML 文件编码必须是 UTF-8
2. 重新打包时确保目录结构正确
3. 不要修改命名空间声明

### Q: 如何保留原有格式？

**A:** 使用 python-pptx 时，只修改 `run.text`，不要修改 `run` 对象本身。

### Q: 如何处理合并单元格？

**A:** 使用 XML 编辑方式，python-pptx 对合并单元格支持有限。

---

## 工具脚本

### 提取所有文本

```python
from pptx import Presentation

def extract_all_text(pptx_path):
    """提取 PPT 中所有文本"""
    pres = Presentation(pptx_path)
    all_text = []
    
    for i, slide in enumerate(pres.slides):
        slide_text = [f"=== Slide {i+1} ==="]
        for shape in slide.shapes:
            if shape.has_text_frame:
                for paragraph in shape.text_frame.paragraphs:
                    text = ' '.join(run.text for run in paragraph.runs)
                    if text.strip():
                        slide_text.append(text)
        all_text.extend(slide_text)
    
    return '\n'.join(all_text)

# 使用
text = extract_all_text('presentation.pptx')
print(text)
```

### 查找占位符

```python
import re
from pptx import Presentation

def find_placeholders(pptx_path, pattern=r'\{\{.*?\}\}'):
    """查找所有占位符"""
    pres = Presentation(pptx_path)
    placeholders = set()
    
    for slide in pres.slides:
        for shape in slide.shapes:
            if shape.has_text_frame:
                text = shape.text
                found = re.findall(pattern, text)
                placeholders.update(found)
    
    return sorted(placeholders)

# 使用
placeholders = find_placeholders('template.pptx')
print("发现的占位符:", placeholders)
```

---

## 参考资源

- [python-pptx 文档](https://python-pptx.readthedocs.io/)
- [Office Open XML 规范](http://officeopenxml.com/anatomyofOOXML-pptx.php)

---

## 下一步

- 查看 [pptxgenjs-guide.md](pptxgenjs-guide.md) 学习如何创建新 PPT
- 浏览 [examples/](examples/) 目录获取更多示例
