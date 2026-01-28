// Grupos iniciais
let grupos = [
    "Grupo 1 - Elson Chaves",
    "Grupo 2 - Antônio Brandão",
    "Grupo 3 - Eliel Miranda",
    "Grupo 4 - Humberto Morgado",
    "Grupo 5 - Marco Chaves",
    "Grupo 6 - Odifax Quaresma",
    "Grupo 7 - Edson Sousa",
    "Grupo 8 - Tayrone Silva"
];

// Meses iniciais (pode começar vazio)
let meses = [
    { ano: 2026, mes: 2 }, // Fevereiro
    { ano: 2026, mes: 3 }, // Março
    { ano: 2026, mes: 4 }  // Abril
];

// Função para renderizar grupos editáveis
function renderizarGrupos() {
    const ul = document.getElementById('lista-grupos');
    ul.innerHTML = '';
    grupos.forEach((grupo, idx) => {
        const li = document.createElement('li');
        const input = document.createElement('input');
        input.value = grupo;
        input.onchange = (e) => {
            grupos[idx] = e.target.value;
            renderizarSemanas();
        };
        li.appendChild(input);
        const btn = document.createElement('button');
        btn.textContent = 'Excluir';
        btn.onclick = () => {
            grupos.splice(idx, 1);
            renderizarGrupos();
            renderizarSemanas();
        };
        li.appendChild(btn);
        ul.appendChild(li);
    });
}
window.adicionarGrupo = function () {
    const nome = document.getElementById('novoGrupoNome').value.trim();
    if (nome) {
        grupos.push(nome);
        document.getElementById('novoGrupoNome').value = '';
        renderizarGrupos();
        renderizarSemanas();
    }
};

// Função para renderizar meses editáveis
function renderizarMeses() {
    const lista = document.getElementById('meses-lista');
    lista.innerHTML = '';
    meses.forEach((m, idx) => {
        const nomeMes = new Date(m.ano, m.mes - 1).toLocaleString('pt-BR', { month: 'long' });
        const tag = document.createElement('span');
        tag.className = 'mes-tag';
        tag.style.background = coresMeses[idx % coresMeses.length];
        tag.textContent = `${nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1)} / ${m.ano}`;
        const btn = document.createElement('button');
        btn.textContent = 'Excluir';
        btn.onclick = () => {
            meses.splice(idx, 1);
            renderizarMeses();
            renderizarSemanas();
        };
        tag.appendChild(btn);
        lista.appendChild(tag);
    });
}
window.adicionarMes = function () {
    const valor = document.getElementById('novoMes').value;
    if (valor) {
        const [ano, mes] = valor.split('-').map(Number);
        meses.push({ ano, mes });
        document.getElementById('novoMes').value = '';
        renderizarMeses();
        renderizarSemanas();
    }
};

// Cores para cada mês
const coresMeses = [
    '#3b5998', // azul
    '#e67e22', // laranja
    '#16a085', // verde
    '#8e44ad', // roxo
    '#e74c3c', // vermelho
    '#2980b9', // azul escuro
    '#f39c12', // amarelo
];

// Função para calcular as semanas de cada mês (segunda a domingo)
function semanasDoMes(ano, mes) {
    let semanas = [];
    let data = new Date(ano, mes - 1, 1);
    // Encontra a primeira segunda-feira do mês
    while (data.getDay() !== 1) {
        data.setDate(data.getDate() + 1);
    }
    let semana = 1;
    while (data.getMonth() === mes - 1) {
        let inicio = new Date(data);
        let fim = new Date(data);
        fim.setDate(fim.getDate() + 6);
        // Se o fim passar do mês, ajusta para o último dia do mês
        if (fim.getMonth() !== mes - 1) {
            fim = new Date(ano, mes, 0);
        }
        semanas.push({
            semana: semana++,
            inicio: inicio,
            fim: fim
        });
        data.setDate(data.getDate() + 7);
    }
    return semanas;
}

// Renderiza as semanas no formulário
function renderizarSemanas() {
    const section = document.getElementById('semanas-section');
    section.innerHTML = '';
    meses.forEach((m, idxMes) => {
        const nomeMes = new Date(m.ano, m.mes - 1).toLocaleString('pt-BR', { month: 'long' });
        const semanas = semanasDoMes(m.ano, m.mes);
        semanas.forEach((sem, idxSem) => {
            const div = document.createElement('div');
            div.className = 'semana-card';
            div.style.borderLeftColor = coresMeses[idxMes % coresMeses.length];
            div.innerHTML = `
        <label>${nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1)} - ${sem.semana}ª semana</label>
        <span class="datas">${sem.inicio.toLocaleDateString('pt-BR')} a ${sem.fim.toLocaleDateString('pt-BR')}</span>
        <select name="grupo${idxMes}_${idxSem}">
          ${grupos.map(g => `<option value="${g}">${g}</option>`).join('')}
        </select>
      `;
            section.appendChild(div);
        });
    });
}

// Exporta para PDF formatado e colorido
window.exportarPDF = function () {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    let y = 18;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(59, 89, 152);
    doc.text('Designação de Limpeza do Salão do Reino', 105, y, { align: 'center' });
    y += 10;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(44, 62, 80);

    meses.forEach((m, idxMes) => {
        const nomeMes = new Date(m.ano, m.mes - 1).toLocaleString('pt-BR', { month: 'long' });
        const semanas = semanasDoMes(m.ano, m.mes);
        let cor = coresMeses[idxMes % coresMeses.length];
        // Converte cor hex para RGB
        let rgb = cor.match(/\w\w/g).map(x => parseInt(x, 16));
        y += 6;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(15);
        doc.setTextColor(...rgb);
        doc.text(`${nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1)} / ${m.ano}`, 20, y);
        y += 4;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(44, 62, 80);
        semanas.forEach((sem, idxSem) => {
            if (y > 270) { doc.addPage(); y = 18; }
            doc.setFillColor(...rgb);
            doc.roundedRect(15, y - 2, 180, 10, 2, 2, 'F');
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(255, 255, 255);
            doc.text(`${sem.semana}ª semana: ${sem.inicio.toLocaleDateString('pt-BR')} a ${sem.fim.toLocaleDateString('pt-BR')}`, 20, y + 5);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(44, 62, 80);
            const grupo = document.querySelector(`select[name="grupo${idxMes}_${idxSem}"]`).value;
            y += 10;
            doc.text(`Responsável: ${grupo}`, 25, y + 2);
            y += 8;
        });
    });

    // Observações
    y += 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(59, 89, 152);
    doc.text('Informações Importantes:', 20, y);
    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(44, 62, 80);
    let obs = document.getElementById('observacoes').value || '';
    let obsLines = doc.splitTextToSize(obs, 170);
    doc.text(obsLines, 20, y);

    doc.save('designacao_limpeza.pdf');
};

// Inicialização
renderizarGrupos();
renderizarMeses();
renderizarSemanas();
``