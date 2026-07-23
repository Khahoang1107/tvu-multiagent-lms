
let novaChatOpen = false;
let novaRoamInterval = null;

function toggleNovaChat() {
  novaChatOpen = !novaChatOpen;
  const panel = document.getElementById('novaChatPanel');
  const widget = document.getElementById('novaPremiumWidget');
  const svgWrapper = document.getElementById('novaMascotWrapper');
  
  if(novaChatOpen) {
    panel.style.display = 'block';
    widget.classList.add('nova-open');
    svgWrapper.setAttribute('aria-label', 'Đóng trợ lý NOVA');
    stopNovaRoaming();
    requestAnimationFrame(() => document.getElementById('novaChatInput')?.focus());
  } else {
    panel.style.display = 'none';
    widget.classList.remove('nova-open');
    svgWrapper.setAttribute('aria-label', 'Mở trợ lý NOVA');
    startNovaRoaming();
  }
}

async function sendNovaMsg(text) {
  const input = document.getElementById('novaChatInput');
  const msg = text || input.value.trim();
  if(!msg) return;
  
  const msgs = document.getElementById('novaChatMessages');
  const userMessage = document.createElement('div');
  userMessage.className = 'nova-message user';
  userMessage.textContent = msg;
  msgs.appendChild(userMessage);
  input.value = '';
  msgs.scrollTop = msgs.scrollHeight;
  
  const thinkingId = `nova-thinking-${Date.now()}`;
  const botMessage = document.createElement('div');
  botMessage.className = 'nova-message bot';
  botMessage.id = thinkingId;
  botMessage.textContent = 'NOVA đang phân tích yêu cầu của bạn dựa trên hồ sơ BKT và tiến độ học tập...';
  msgs.appendChild(botMessage);
  msgs.scrollTop = msgs.scrollHeight;

  let answer = '';
  try {
    if (typeof askAgentAwareChat === 'function') {
      answer = await askAgentAwareChat(msg);
    } else {
      answer = 'Xin lỗi, hệ thống AI hiện chưa sẵn sàng (askAgentAwareChat not found).';
    }
  } catch (error) {
    console.error("NOVA Chat Error:", error);
    if (typeof buildLocalLearningCoachReply === 'function') {
      answer = buildLocalLearningCoachReply(msg);
    } else {
      answer = 'NOVA đang gặp sự cố kết nối. Vui lòng thử lại sau.';
    }
  }

  const thinking = document.getElementById(thinkingId);
  if (thinking) {
    thinking.innerHTML = answer.replace(/\n/g, '<br>');
  }
  msgs.scrollTop = msgs.scrollHeight;
}

function getSafeNovaPosition() {
  const mascotWidth = 130;
  const sidebarSafeZone = window.innerWidth > 900 ? 235 : 12;
  const minX = sidebarSafeZone;
  const maxX = Math.max(minX, window.innerWidth - mascotWidth - 18);
  const baseY = Math.max(90, window.innerHeight - 178);
  return {
    x: minX + Math.random() * (maxX - minX),
    y: baseY + (Math.random() * 12 - 6)
  };
}

function doNovaRoamStep() {
  if(novaChatOpen) return;
  
  const widget = document.getElementById('novaPremiumWidget');
  const svgWrapper = document.getElementById('novaMascotWrapper');
  const currentX = widget.getBoundingClientRect().left;
  const nextPos = getSafeNovaPosition();
  if(typeof setNova3DLook === 'function') {
    if(nextPos.x > currentX) {
      setNova3DLook('right');
    } else {
      setNova3DLook('left');
    }
    setNova3DWalk(true);
    setTimeout(() => {
      setNova3DWalk(false);
      setNova3DLook('forward');
    }, 4000);
  }
  
  widget.style.right = 'auto';
  widget.style.bottom = 'auto';
  widget.style.left = `${nextPos.x}px`;
  widget.style.top = `${nextPos.y}px`;
}

function startNovaRoaming() {
  if(novaChatOpen) return;
  clearInterval(novaRoamInterval);
  doNovaRoamStep();
  novaRoamInterval = setInterval(doNovaRoamStep, 6500);
}

function stopNovaRoaming() {
  clearInterval(novaRoamInterval);
  const widget = document.getElementById('novaPremiumWidget');
  if(!widget) return;
  widget.style.right = '';
  widget.style.bottom = '';
  widget.style.left = 'auto';
  widget.style.top = 'auto';
  
  if(typeof setNova3DWalk === 'function') {
    setNova3DWalk(false);
    setNova3DLook('forward');
  }
}

// Let NOVA walk inside a safe lower lane after the interface is ready.
document.addEventListener('DOMContentLoaded', () => {
  
  setTimeout(startNovaRoaming, 1200);
});

// Make studentPortalBot draggable
function makeBotDraggable(botId) {
  const botEl = document.getElementById(botId);
  if(!botEl) return;
  
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  let isDragging = false;
  
  botEl.onmousedown = dragMouseDown;
  botEl.style.cursor = 'grab';

  function dragMouseDown(e) {
    // Only drag on the main avatar, not the chat window or close button
    if(e.target.closest('.portal-bot-panel') || e.target.closest('.portal-bot-close')) return;
    
    e = e || window.event;
    e.preventDefault();
    pos3 = e.clientX;
    pos4 = e.clientY;
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
    botEl.style.cursor = 'grabbing';
    botEl.style.transition = 'none'; // Disable transition while dragging
    isDragging = false;
  }

  function elementDrag(e) {
    e = e || window.event;
    e.preventDefault();
    isDragging = true; // Mark as dragged
    
    pos1 = pos3 - e.clientX;
    pos2 = pos4 - e.clientY;
    pos3 = e.clientX;
    pos4 = e.clientY;
    
    // Calculate new position
    let newTop = botEl.offsetTop - pos2;
    let newLeft = botEl.offsetLeft - pos1;
    
    // Boundary checks
    if(newTop < 0) newTop = 0;
    if(newLeft < 0) newLeft = 0;
    if(newTop + botEl.offsetHeight > window.innerHeight) newTop = window.innerHeight - botEl.offsetHeight;
    if(newLeft + botEl.offsetWidth > window.innerWidth) newLeft = window.innerWidth - botEl.offsetWidth;
    
    botEl.style.top = newTop + "px";
    botEl.style.left = newLeft + "px";
    botEl.style.bottom = 'auto'; // Remove bottom constraint
    botEl.style.right = 'auto'; // Remove right constraint
  }

  function closeDragElement(e) {
    document.onmouseup = null;
    document.onmousemove = null;
    botEl.style.cursor = 'grab';
    botEl.style.transition = ''; // Restore transition
    
    // If it was just a click (not dragged), let the normal click handler work
    // We can do this by overriding click if dragged
    if(isDragging) {
      // Prevent the next click event from firing since it was a drag
      const preventClick = function(e) {
        e.stopPropagation();
        e.preventDefault();
        botEl.removeEventListener('click', preventClick, true);
      };
      botEl.addEventListener('click', preventClick, true);
    }
  }
}

// Initialize dragging after DOM loads
document.addEventListener('DOMContentLoaded', () => {
  
  makeBotDraggable('studentPortalBot');
});
