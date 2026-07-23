import re

with open('frontend/app.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Add logic to hide novaPremiumWidget when pageId === 'quiz'
# Find the start of switchPage
idx_switch = content.find('function switchPage(pageId, src = null) {')
if idx_switch != -1:
    # Find the end of switchPage
    idx_switch_end = content.find('}', content.find('if(currentUser.role === \'student\') {', idx_switch) + 1000)
    
    # Actually, we can just insert the hide logic right after the `if(pageEl)` block
    insert_pos = content.find('// Sidebar styling', idx_switch)
    if insert_pos != -1:
        new_logic = """
  // Hide/Show chatbot widget based on page
  const premiumWidget = document.getElementById('novaPremiumWidget');
  if(premiumWidget) {
    if(pageId === 'quiz' || (fullPageId && fullPageId.startsWith('quiz'))) {
      premiumWidget.style.display = 'none';
    } else {
      premiumWidget.style.display = 'flex';
    }
  }
  
"""
        content = content[:insert_pos] + new_logic + content[insert_pos:]

with open('frontend/app.html', 'w', encoding='utf-8') as f:
    f.write(content)
    
print("Added hide logic to switchPage")
