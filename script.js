let dados = [];

async function iniciarBusca() {
    try {
        // Ler termo de busca do input (se existir)
        const queryInput = document.querySelector('#search-input');
        const rawQuery = queryInput ? queryInput.value.trim().toLowerCase() : '';

        // Se ainda não carregamos os dados, buscar e armazenar
        if (!dados || dados.length === 0) {
            const resposta = await fetch('data.json');
            if (!resposta.ok) throw new Error('Resposta da rede não OK');
            dados = await resposta.json();
        }

        // Se não houver termo, renderiza tudo
        if (!rawQuery) {
            renderizarCards(dados);
            return dados;
        }

        // Filtrar por nome, descrição ou ano (busca por substring, case-insensitive)
        const filtrados = dados.filter(function (item) {
            const nome = (item.nome || '').toString().toLowerCase();
            const descricao = (item['descrição'] || item.descricao || '').toString().toLowerCase();
            const ano = (item.ano || '').toString().toLowerCase();
            return (
                nome.indexOf(rawQuery) !== -1 ||
                descricao.indexOf(rawQuery) !== -1 ||
                ano.indexOf(rawQuery) !== -1
            );
        });

        renderizarCards(filtrados);
        return filtrados;
    } catch (err) {
        console.error('Erro em iniciarBusca:', err);
        return [];
    }
}

function renderizarCards(lista) {
    const container = document.querySelector('.card-container');
    if (!container) return;
    container.innerHTML = '';

    lista.forEach(function (item) {
        const article = document.createElement('article');

        const h2 = document.createElement('h2');
        h2.textContent = item.nome || 'Sem nome';

        const p = document.createElement('p');
        p.innerHTML = '<strong>Resumo:</strong> ' + (item['descrição'] || item.descricao || 'Descrição indisponível');

        const a = document.createElement('a');
        a.href = item.link || '#';
        a.textContent = 'Ler mais';

        if (/^https?:\/\//i.test(a.href)) {
            a.target = '_blank';
            const existingRel = a.getAttribute('rel') || '';
            const parts = existingRel.split(/\s+/).filter(Boolean);
            if (parts.indexOf('noopener') === -1) parts.push('noopener');
            if (parts.indexOf('noreferrer') === -1) parts.push('noreferrer');
            a.setAttribute('rel', parts.join(' '));
        }

        article.appendChild(h2);
        article.appendChild(p);
        article.appendChild(a);

        container.appendChild(article);
    });
}

// Popula automaticamente ao carregar a página
document.addEventListener('DOMContentLoaded', function () {
    iniciarBusca();

    // Vincular Enter no input para executar a busca
    const input = document.querySelector('#search-input');
    if (input) {
        input.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') iniciarBusca();
        });
    }
});