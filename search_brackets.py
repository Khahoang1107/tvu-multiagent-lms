#!/usr/bin/env python3
"""Find unclosed brackets in JavaScript within app.html"""

import re

with open(r'd:\Multi-Agent\web\frontend\frontend\app.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Find all <script> sections
in_script = False
script_start = 0
script_sections = []

for i, line in enumerate(lines, 1):
    if '<script>' in line.lower() or '<script ' in line.lower():
        in_script = True
        script_start = i
    if '</script>' in line.lower():
        if in_script:
            script_sections.append((script_start, i))
        in_script = False

print(f"Found {len(script_sections)} script sections:")
for s, e in script_sections:
    print(f"  Lines {s} - {e}")

# Now analyze brackets in script sections
for sec_start, sec_end in script_sections:
    print(f"\n=== Analyzing script section lines {sec_start}-{sec_end} ===")
    
    # Track bracket stacks
    curly_stack = []  # { }
    paren_stack = []  # ( )
    square_stack = []  # [ ]
    
    in_string = False
    string_char = None
    in_template = False
    template_depth = 0
    in_line_comment = False
    in_block_comment = False
    
    for line_num in range(sec_start, sec_end + 1):
        line = lines[line_num - 1]
        i = 0
        in_line_comment = False
        
        while i < len(line):
            ch = line[i]
            
            # Handle line comments
            if not in_string and not in_block_comment and i + 1 < len(line) and line[i:i+2] == '//':
                break  # rest of line is comment
            
            # Handle block comments
            if not in_string and not in_block_comment and i + 1 < len(line) and line[i:i+2] == '/*':
                in_block_comment = True
                i += 2
                continue
            if in_block_comment:
                if i + 1 < len(line) and line[i:i+2] == '*/':
                    in_block_comment = False
                    i += 2
                    continue
                i += 1
                continue
            
            # Handle strings
            if not in_string and ch in ('"', "'"):
                in_string = True
                string_char = ch
                i += 1
                continue
            if in_string and ch == '\\':
                i += 2  # skip escaped char
                continue
            if in_string and ch == string_char:
                in_string = False
                i += 1
                continue
            
            # Handle template literals (backticks) - simplified
            if not in_string and ch == '`':
                in_string = True
                string_char = '`'
                i += 1
                continue
            
            if in_string:
                i += 1
                continue
            
            # Track brackets
            if ch == '{':
                curly_stack.append(line_num)
            elif ch == '}':
                if curly_stack:
                    curly_stack.pop()
                else:
                    print(f"  ❌ Extra closing '}}' at line {line_num}: {line.strip()[:80]}")
            elif ch == '(':
                paren_stack.append(line_num)
            elif ch == ')':
                if paren_stack:
                    paren_stack.pop()
                else:
                    print(f"  ❌ Extra closing ')' at line {line_num}: {line.strip()[:80]}")
            elif ch == '[':
                square_stack.append(line_num)
            elif ch == ']':
                if square_stack:
                    square_stack.pop()
                else:
                    print(f"  ❌ Extra closing ']' at line {line_num}: {line.strip()[:80]}")
            
            i += 1
    
    if curly_stack:
        print(f"  ❌ UNCLOSED '{{' opened at lines: {curly_stack}")
    if paren_stack:
        print(f"  ❌ UNCLOSED '(' opened at lines: {paren_stack}")
    if square_stack:
        print(f"  ❌ UNCLOSED '[' opened at lines: {square_stack}")
    
    if not curly_stack and not paren_stack and not square_stack:
        print(f"  ✅ All brackets balanced in this section")
