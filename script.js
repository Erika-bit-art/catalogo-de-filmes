let listaFilmes = []
let filmesBusca = []


const inputBusca = window.document.querySelector('input#barraBusca')
const buttonBusca = window.document.querySelector('button#btnBusca')
const catalogo = window.document.querySelector('div#catalogo')



async function buscarFilmes(nomeFilme){

    const chave = window.document.querySelector('input#chaveAPI').value 

    if(!chave){
        window.alert('Por favor, insira a chave de acesso para continuar')
        return
    }


    const  url = `https://www.omdbapi.com/?s=${nomeFilme}&apikey=${chave}`
    const resposta = await fetch(url)
    const dados = await resposta.json()

    if (dados.Response === "True") {
        filmesBusca = dados.Search;
        exibirFilmes(filmesBusca);
        mostrarEstatisticas();
    } else {
        catalogo.innerHTML = `<p>Nenhum filme encontrado para "${nomeFilme}"</p>`;
        document.getElementById('estatisticas').innerHTML = ""; 
    }

    console.log(dados)

    return dados.Search


}

function exibirFilmes(filmes){

    catalogo.innerHTML = ''

    if(!filmes){
        catalogo.innerHTML = '<p>Nenhum filme encontrado :(</p>'
        return
    }


    filmes.forEach(filme =>{

        const imagem = filme.Poster !== 'N/A' ? filme.Poster : 'filmesemposter.png'
    
        catalogo.innerHTML += `
            <div class="card" onclick="exibirDetalhes('${filme.imdbID}')">    
                <img src="${imagem}" onerror="this.src='filmesemposter.png'" alt="Poster de ${filme.Title}">
                <div class="card-info"> 
                    <h3>${filme.Title}</h3>
                    <p>Tipo: ${filme.Type}</p>
                    <p>Ano: ${filme.Year}</p>
                </div>
            </div>
        `   
    })
}

buttonBusca.addEventListener('click', async() =>{

    const nomeFilme = window.document.querySelector('input#barraBusca').value 
    const filmes = await buscarFilmes(nomeFilme)
    exibirFilmes(filmes)


})


async function exibirDetalhes(id) {


    const filmeEncontrado = filmesBusca.find(f => f.imdbID === id);

    if (filmeEncontrado) {
        console.log("Filme encontrado na lista local:", filmeEncontrado.Title);
    }



    const chave = window.document.querySelector('input#chaveAPI').value 
    const url = `https://www.omdbapi.com/?i=${id}&apikey=${chave}`
    
    const resposta = await fetch(url)
    const filme = await resposta.json()

    document.querySelector('h2#tituloModal').innerText = filme.Title
    document.querySelector('img#modalPoster').src = filme.Poster !== 'N/A' ? filme.Poster : 'filmesemposter.png'
    document.querySelector('span#modalElenco').innerText = filme.Actors
    document.querySelector('span#modalGenero').innerText = filme.Genre
    document.querySelector('span#modalNota').innerText = filme.imdbRating
    document.querySelector('span#modalDirecao').innerText = filme.Director
    document.querySelector('span#modalSinopse').innerText = filme.Plot
    document.querySelector('span#modalDuracao').innerText = filme.Runtime

    document.querySelector('div#detalhes').style.display = 'flex'
}

document.querySelector('button#btnFechar').addEventListener('click', () => {
    document.querySelector('div#detalhes').style.display = 'none'
})



function filtrar() {
    const tipoSelecionado = document.querySelector('select#tipo').value

    const listaFiltrada = (tipoSelecionado === "")  ? filmesBusca : filmesBusca.filter(filme => filme.Type === tipoSelecionado)

    exibirFilmes(listaFiltrada)
}

window.document.querySelector('select#tipo').addEventListener('change', filtrar)

function ordenar() {
    const criterio = document.querySelector('select#ordenacao').value
    
    let listaOrdenada = [...filmesBusca]

    if (criterio === 'anoRecente') {
        listaOrdenada.sort((a, b) => b.Year - a.Year)
    } else if (criterio === 'anoAntigo') {
        listaOrdenada.sort((a, b) => a.Year - b.Year)
    } else if (criterio === 'titulo') {
        listaOrdenada.sort((a, b) => a.Title.localeCompare(b.Title))
    }

    exibirFilmes(listaOrdenada)
}

window.document.querySelector('select#ordenacao').addEventListener('change', ordenar)


function mostrarEstatisticas() {
    const containerEstatisticas = document.querySelector('div#estatisticas');
    
    const estatisticas = filmesBusca.reduce((acc, f) => {
        if (f.Type === 'movie') acc.filmes++;
        else if (f.Type === 'series') acc.series++;
        else if (f.Type === 'game') acc.games++;
        
        acc.somaAnos += Number(f.Year);
        
        return acc;
    }, { filmes: 0, series: 0, games: 0, somaAnos: 0 }); 

    const total = filmesBusca.length;
    const mediaAno = total > 0 ? (estatisticas.somaAnos / total).toFixed(0) : 0;

    containerEstatisticas.innerHTML = `
        <p>
            Total: ${total} | 
            Filmes: ${estatisticas.filmes} | 
            Séries: ${estatisticas.series} | 
            Jogos: ${estatisticas.games} | 
            <strong>Média de Ano: ${mediaAno}</strong>
        </p>
    `;
}










