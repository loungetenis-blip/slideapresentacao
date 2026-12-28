const slides = Array.from(document.querySelectorAll('.slide'));
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const progressFill = document.getElementById('progress-fill');
const slideCounter = document.getElementById('slide-counter');
const drawer = document.getElementById('slide-drawer');
const drawerList = document.getElementById('drawer-list');

let currentIndex = 0;
let activeTimers = [];

function clearTimers() {
  activeTimers.forEach((id) => clearTimeout(id));
  activeTimers = [];
}

function schedule(fn, delay) {
  const id = setTimeout(fn, delay);
  activeTimers.push(id);
  return id;
}

/* ==================== NAVEGAÇÃO DE SLIDES ==================== */
function buildDrawer() {
  drawerList.innerHTML = '';
  slides.forEach((slide, idx) => {
    const btn = document.createElement('button');
    btn.className = 'drawer-item' + (idx === currentIndex ? ' active' : '');
    btn.textContent = slide.dataset.title || `Slide ${idx + 1}`;
    btn.addEventListener('click', () => {
      goToSlide(idx);
      toggleDrawer(false);
    });
    drawerList.appendChild(btn);
  });
}

function updateUI() {
  slides.forEach((s, idx) => s.classList.toggle('active', idx === currentIndex));
  btnPrev.disabled = currentIndex === 0;
  btnNext.disabled = currentIndex === slides.length - 1;
  btnNext.textContent = currentIndex === slides.length - 1 ? 'Fim ✓' : 'Próximo →';

  const pct = ((currentIndex + 1) / slides.length) * 100;
  progressFill.style.width = `${pct}%`;
  slideCounter.textContent = `${currentIndex + 1} / ${slides.length}`;

  Array.from(drawerList.children).forEach((item, idx) => {
    item.classList.toggle('active', idx === currentIndex);
  });

  onSlideEnter(currentIndex);
}

function goToSlide(index) {
  if (index < 0 || index >= slides.length) return;
  clearTimers();
  currentIndex = index;
  updateUI();
}

function nextSlide() {
  goToSlide(currentIndex + 1);
}

function prevSlide() {
  goToSlide(currentIndex - 1);
}

window.nextSlide = nextSlide;

btnPrev.addEventListener('click', prevSlide);
btnNext.addEventListener('click', nextSlide);

function toggleDrawer(force) {
  const open = typeof force === 'boolean' ? force : !drawer.classList.contains('open');
  drawer.classList.toggle('open', open);
  drawer.setAttribute('aria-hidden', String(!open));
}

document.getElementById('btn-menu').addEventListener('click', () => toggleDrawer());
document.getElementById('btn-close-drawer').addEventListener('click', () => toggleDrawer(false));

document.getElementById('btn-fullscreen').addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
});

document.addEventListener('keydown', (e) => {
  // Evita trocar de slide se estiver editando texto (contenteditable)
  if (document.activeElement && document.activeElement.isContentEditable) return;

  if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
    e.preventDefault();
    nextSlide();
  } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
    e.preventDefault();
    prevSlide();
  } else if (e.key.toLowerCase() === 'm') {
    toggleDrawer();
  } else if (e.key.toLowerCase() === 'f') {
    document.getElementById('btn-fullscreen').click();
  } else if (e.key === 'Escape') {
    toggleDrawer(false);
  }
});

/* ==================== SLIDE 3: DEMO E-COMMERCE → WHATSAPP ==================== */
const ecomViews = {
  store: document.getElementById('ecom-view-store'),
  bag: document.getElementById('ecom-view-bag'),
  wa: document.getElementById('ecom-view-wa'),
};
const bagCountEl = document.getElementById('ecom-bag-count');
const bagItemsList = document.getElementById('bag-items-list');
const bagTotalValue = document.getElementById('bag-total-value');
const ecomWaMsg = document.getElementById('ecom-wa-msg');
const ecomWaReply = document.getElementById('ecom-wa-reply');
const ecomStepCards = Array.from(document.querySelectorAll('[data-ecom-step]'));

let bag = [];

function setEcomStep(stepNum) {
  ecomStepCards.forEach((c) => {
    c.classList.toggle('active-step', Number(c.dataset.ecomStep) === stepNum);
  });
}

function showEcomView(name) {
  Object.entries(ecomViews).forEach(([k, el]) => {
    el.classList.toggle('active', k === name);
  });
  if (name === 'store') setEcomStep(1);
  if (name === 'bag') setEcomStep(2);
  if (name === 'wa') setEcomStep(3);
}

function renderBag() {
  bagCountEl.textContent = String(bag.length);
  if (bag.length === 0) {
    bagItemsList.innerHTML = '<p style="font-size:0.78rem;color:#6b7280;text-align:center;margin-top:30px;">Sua sacola está vazia.</p>';
    bagTotalValue.textContent = 'R$ 0,00';
    return;
  }

  let total = 0;
  bagItemsList.innerHTML = bag
    .map((item) => {
      total += item.price;
      return `
        <div class="bag-item">
          <div>
            <strong>${item.name}</strong><br>
            <small style="color:#6b7280">Tam. ${item.size}</small>
          </div>
          <strong>R$ ${item.price.toFixed(2).replace('.', ',')}</strong>
        </div>
      `;
    })
    .join('');

  bagTotalValue.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;

  const lines = bag
    .map((i) => `🛍️ <strong>1x ${i.name} (Tam. ${i.size})</strong> — R$ ${i.price.toFixed(2).replace('.', ',')}`)
    .join('<br>');

  ecomWaMsg.innerHTML = `
    Olá! Acabei de montar minha sacola no site:<br><br>
    ${lines}<br><br>
    💰 <strong>Total: R$ ${total.toFixed(2).replace('.', ',')}</strong><br>
    Como faço para pagar / reservar?
    <span class="wa-time">14:32 ✓✓</span>
  `;
}

document.querySelectorAll('.size-pills').forEach((group) => {
  group.addEventListener('click', (e) => {
    const pill = e.target.closest('.size-pill');
    if (!pill) return;
    group.querySelectorAll('.size-pill').forEach((p) => p.classList.remove('selected'));
    pill.classList.add('selected');
  });
});

document.getElementById('btn-add-dress').addEventListener('click', () => {
  const size = document.querySelector('#ecom-view-store .ecom-card:nth-child(1) .size-pill.selected')?.textContent || 'M';
  bag.push({ name: 'Vestido Midi Linho', size, price: 249.9 });
  renderBag();
});

document.getElementById('btn-add-blazer').addEventListener('click', () => {
  const size = document.querySelector('#ecom-view-store .ecom-card:nth-child(2) .size-pill.selected')?.textContent || 'P';
  bag.push({ name: 'Blazer Classic Bege', size, price: 329.9 });
  renderBag();
});

document.getElementById('ecom-open-bag').addEventListener('click', () => showEcomView('bag'));
document.getElementById('ecom-back-store').addEventListener('click', () => showEcomView('store'));
document.getElementById('ecom-back-bag').addEventListener('click', () => showEcomView('bag'));
document.getElementById('btn-go-wa').addEventListener('click', () => {
  if (bag.length === 0) {
    bag = [{ name: 'Vestido Midi Linho', size: 'M', price: 249.9 }];
    renderBag();
  }
  showEcomView('wa');
  ecomWaReply.style.display = 'none';
  schedule(() => {
    ecomWaReply.style.display = 'block';
  }, 900);
});

function runEcomAutoDemo() {
  bag = [];
  renderBag();
  ecomWaReply.style.display = 'none';
  showEcomView('store');

  schedule(() => {
    document.getElementById('btn-add-dress').click();
  }, 700);
  schedule(() => {
    document.getElementById('btn-add-blazer').click();
  }, 1500);
  schedule(() => {
    showEcomView('bag');
  }, 2400);
  schedule(() => {
    showEcomView('wa');
  }, 3800);
  schedule(() => {
    ecomWaReply.style.display = 'block';
  }, 4700);
}

document.getElementById('btn-replay-ecom').addEventListener('click', () => {
  clearTimers();
  runEcomAutoDemo();
});

/* ==================== SLIDE 4: ANIMAÇÃO DO TRAJETO NO FUNIL ==================== */
const journeyNodes = Array.from(document.querySelectorAll('.j-node'));
const journeyCaption = document.getElementById('journey-caption');
const traveler = document.getElementById('journey-traveler');

const journeyStages = {
  1: {
    x: 110, y: 130, color: '#141416',
    tag: 'Etapa 1 • Atração',
    text: 'A cliente vê um look no Instagram, anúncio ou link da bio e clica para abrir o seu Site Catálogo.',
  },
  2: {
    x: 310, y: 130, color: '#141416',
    tag: 'Etapa 2 • Catálogo',
    text: 'Navega pelas categorias, confere fotos, preços e escolhe o tamanho ideal sem precisar esperar resposta.',
  },
  3: {
    x: 530, y: 130, color: '#141416',
    tag: 'Etapa 3 • Sacola',
    text: 'Coloca as peças na sacola. Aqui o funil observa se ela finaliza o pedido ou se sai da página.',
  },
  4: {
    x: 760, y: 75, color: '#25D366',
    tag: 'Etapa 4A • Fechamento',
    text: 'Ao clicar em Finalizar, o pedido completo vai direto para o WhatsApp da loja para pagamento e envio.',
  },
  5: {
    x: 740, y: 235, color: '#C8A45D',
    tag: 'Etapa 4B • Recuperação',
    text: 'Se ela sair sem finalizar, a automação envia mensagens estratégicas (15m / 2h / 24h) trazendo ela de volta.',
  },
  6: {
    x: 470, y: 320, color: '#7C3AED',
    tag: 'Etapa 5 • Retenção',
    text: 'Após a compra: lembretes automáticos do carnê, pós-venda e convites VIP quando ficar ausente.',
  },
};

function focusJourneyStage(stageId) {
  const info = journeyStages[stageId];
  if (!info) return;

  journeyNodes.forEach((n) => n.classList.toggle('active-node', Number(n.dataset.stage) === stageId));
  traveler.setAttribute('opacity', '1');
  traveler.setAttribute('cx', info.x);
  traveler.setAttribute('cy', info.y);
  traveler.setAttribute('fill', info.color);

  journeyCaption.innerHTML = `
    <span class="caption-tag">${info.tag}</span>
    <p>${info.text}</p>
  `;
}

journeyNodes.forEach((node) => {
  node.addEventListener('click', () => {
    clearTimers();
    focusJourneyStage(Number(node.dataset.stage));
  });
});

function runJourneyAnimation() {
  const order = [1, 2, 3, 5, 4, 6];
  order.forEach((stageId, idx) => {
    schedule(() => focusJourneyStage(stageId), idx * 1450);
  });
}

document.getElementById('btn-animate-journey').addEventListener('click', () => {
  clearTimers();
  runJourneyAnimation();
});

/* ==================== SLIDES 5, 6, 7: SIMULADORES DE WHATSAPP ==================== */
const chatScripts = {
  cart: {
    containerId: 'chat-cart',
    statusId: 'cart-status',
    timelineId: 'cart-timeline',
    messages: [
      {
        step: 0,
        type: 'system',
        text: 'Cliente adicionou Vestido Midi Linho (M) e saiu do site',
      },
      {
        step: 0,
        type: 'incoming',
        time: '14:47 • (15 min)',
        text: 'Oi, Camila! 😊 Vi que você deixou o <strong>Vestido Midi Linho (Tam. M)</strong> esperando na sua sacola. Ficou alguma dúvida sobre o caimento ou prazo de entrega?',
      },
      {
        step: 1,
        type: 'incoming',
        time: '16:47 • (2 horas)',
        text: 'Passando rapidinho para avisar que só restam <strong>2 unidades no tamanho M</strong>! Quer que eu separe o seu para não correr o risco de esgotar?',
      },
      {
        step: 2,
        type: 'incoming',
        time: 'Dia seguinte • (24h)',
        text: 'Presente especial para você finalizar hoje: use o cupom <strong>VOLTA10</strong> e garanta <strong>10% OFF</strong> no seu vestido ✨<br><br>👉 <em>Clique aqui para retomar sua sacola</em>',
      },
      {
        step: 2,
        type: 'outgoing',
        time: '10:15 ✓✓',
        text: 'Nossa, ainda bem que avisou! Quero sim, vou fechar com o cupom agora 😍',
      },
    ],
  },

  carne: {
    containerId: 'chat-carne',
    statusId: 'carne-status',
    timelineId: 'carne-timeline',
    messages: [
      {
        step: 0,
        type: 'system',
        text: 'Parcela 2/4 • Vencimento dia 10/05',
      },
      {
        step: 0,
        type: 'incoming',
        time: '07/05 • (-3 dias)',
        text: 'Oi, Juliana! Tudo bem? 💖 Passando só para lembrar com carinho que a <strong>parcela 2/4 do seu carnê (R$ 145,00)</strong> vence daqui a 3 dias, no dia 10/05.',
      },
      {
        step: 1,
        type: 'incoming',
        time: '10/05 • (No dia)',
        text: 'Bom dia, Juliana! Hoje vence a sua parcela de <strong>R$ 145,00</strong>. Para facilitar, já deixei o PIX Copia e Cola prontinho aqui embaixo:<div class="wa-pix-box">00020126580014br.gov.bcb.pix0136atelier-moda-pix-chave...</div>Se já tiver pago, pode desconsiderar esta mensagem 🙏',
      },
      {
        step: 1,
        type: 'outgoing',
        time: '11:20 ✓✓',
        text: 'Acabei de pagar pelo PIX! Muito obrigada pelo lembrete, super prático 🙌',
      },
      {
        step: 2,
        type: 'incoming',
        time: '11:21 • (Automático)',
        text: 'Recebido com sucesso! ✅ Parcela baixada no seu carnê. Obrigada pela pontualidade!',
      },
    ],
  },

  winback: {
    containerId: 'chat-winback',
    statusId: 'winback-status',
    timelineId: 'winback-timeline',
    messages: [
      {
        step: 0,
        type: 'system',
        text: 'Pós-venda e monitoramento de ausência',
      },
      {
        step: 0,
        type: 'incoming',
        time: '7 dias pós-compra',
        text: 'Oi, Mariana! 💕 Seu look chegou certinho? Conta pra gente o que achou da qualidade e do caimento!',
      },
      {
        step: 1,
        type: 'incoming',
        time: '45 dias sem comprar',
        text: 'Mariana, acabou de chegar a <strong>Nova Coleção de Inverno</strong> com peças no estilo que você ama! Dá uma espiada no catálogo:<br>👉 <em>ateliermoda.com.br/novidades</em>',
      },
      {
        step: 2,
        type: 'incoming',
        time: '90 dias ausente',
        text: 'Estamos com saudades de você por aqui! ✨ Liberamos um <strong>vale-mimo de R$ 40,00</strong> válido até domingo para você escolher sua próxima peça favorita.',
      },
      {
        step: 2,
        type: 'outgoing',
        time: '18:04 ✓✓',
        text: 'Amei! Vou olhar o catálogo agora mesmo para aproveitar o vale 😍',
      },
    ],
  },
};

function playChatSimulation(key) {
  const cfg = chatScripts[key];
  if (!cfg) return;

  const container = document.getElementById(cfg.containerId);
  const statusEl = document.getElementById(cfg.statusId);
  const timelineItems = Array.from(document.querySelectorAll(`#${cfg.timelineId} .tl-item`));

  container.innerHTML = '';
  let delay = 250;

  cfg.messages.forEach((msg) => {
    if (msg.type === 'incoming') {
      schedule(() => {
        statusEl.textContent = 'digitando...';
        const typing = document.createElement('div');
        typing.className = 'wa-typing';
        typing.innerHTML = '<span></span><span></span><span></span>';
        container.appendChild(typing);
        container.scrollTop = container.scrollHeight;
      }, delay);
      delay += 850;
    }

    schedule(() => {
      const oldTyping = container.querySelector('.wa-typing');
      if (oldTyping) oldTyping.remove();
      statusEl.textContent = 'online';

      timelineItems.forEach((item) => {
        item.classList.toggle('active', Number(item.dataset.step) === msg.step);
      });

      const el = document.createElement('div');
      if (msg.type === 'system') {
        el.className = 'wa-system-pill';
        el.textContent = msg.text;
      } else {
        el.className = `wa-bubble ${msg.type}`;
        el.innerHTML = `${msg.text}<span class="wa-time">${msg.time}</span>`;
      }
      container.appendChild(el);
      container.scrollTop = container.scrollHeight;
    }, delay);

    delay += 1250;
  });
}

document.querySelectorAll('.replay-chat-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    clearTimers();
    playChatSimulation(btn.dataset.chat);
  });
});

/* ==================== GATILHOS AO ENTRAR EM CADA SLIDE ==================== */
function onSlideEnter(index) {
  if (index === 2) runEcomAutoDemo();
  if (index === 3) runJourneyAnimation();
  if (index === 4) playChatSimulation('cart');
  if (index === 5) playChatSimulation('carne');
  if (index === 6) playChatSimulation('winback');
}

// Inicialização
buildDrawer();
updateUI();
