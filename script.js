/* ==========================================================
   ELEMENTOS PRINCIPAIS
   Localiza o formulário, o menu e o botão mobile.
========================================================== */

const form = document.getElementById("quoteForm");
const menuMobile = document.getElementById("menuMobile");
const menu = document.querySelector(".menu");


/* ==========================================================
   MENU MOBILE
   Abre e fecha o menu no celular.
========================================================== */

if (menuMobile && menu) {

    menuMobile.addEventListener("click", function () {

        /* Adiciona ou remove a classe active */
        menu.classList.toggle("active");

        /* Verifica se o menu está aberto */
        const menuAberto = menu.classList.contains("active");

        /* Altera o ícone do botão */
        menuMobile.textContent = menuAberto ? "✕" : "☰";

        /* Melhora a acessibilidade */
        menuMobile.setAttribute(
            "aria-expanded",
            menuAberto ? "true" : "false"
        );

    });


    /* Fecha o menu depois que o visitante clicar em um link */
    const linksMenu = menu.querySelectorAll("a");

    linksMenu.forEach(function (link) {

        link.addEventListener("click", function () {

            menu.classList.remove("active");

            menuMobile.textContent = "☰";

            menuMobile.setAttribute(
                "aria-expanded",
                "false"
            );

        });

    });

}

/* =====================================================
   PREVIEW, REMOÇÃO E DRAG AND DROP DE ATÉ 5 ARQUIVOS
===================================================== */

const inputArquivo = document.getElementById("arquivo");
const uploadArea = document.getElementById("uploadArea");
const previewContainer = document.getElementById("previewContainer");
const previewLista = document.getElementById("previewLista");
const previewStatus = document.getElementById("previewStatus");

let arquivosSelecionados = [];

function formatarTamanho(bytes) {
    if (bytes < 1024) {
        return bytes + " bytes";
    }

    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(1) + " KB";
    }

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function atualizarInputArquivo() {
    const transferencia = new DataTransfer();

    arquivosSelecionados.forEach(function (arquivo) {
        transferencia.items.add(arquivo);
    });

    inputArquivo.files = transferencia.files;
}

function arquivoJaExiste(novoArquivo) {
    return arquivosSelecionados.some(function (arquivoAtual) {
        return (
            arquivoAtual.name === novoArquivo.name &&
            arquivoAtual.size === novoArquivo.size &&
            arquivoAtual.lastModified === novoArquivo.lastModified
        );
    });
}

function adicionarArquivos(novosArquivos) {
    const listaNovosArquivos = Array.from(novosArquivos);
    let limiteAtingido = false;

    listaNovosArquivos.forEach(function (arquivo) {
        if (arquivoJaExiste(arquivo)) {
            return;
        }

        if (arquivosSelecionados.length >= 5) {
            limiteAtingido = true;
            return;
        }

        arquivosSelecionados.push(arquivo);
    });

    if (limiteAtingido) {
        alert("Você pode enviar no máximo 5 arquivos.");
    }

    atualizarInputArquivo();
    mostrarPreviews();
}

function removerArquivo(indice) {
    arquivosSelecionados.splice(indice, 1);

    atualizarInputArquivo();
    mostrarPreviews();
}

function mostrarPreviews() {
    previewLista.innerHTML = "";

    const possuiArquivos = arquivosSelecionados.length > 0;

    uploadArea.classList.toggle("tem-arquivos", possuiArquivos);

    if (!possuiArquivos) {
        previewContainer.style.display = "none";
        previewStatus.textContent = "";
        return;
    }

    previewContainer.style.display = "block";

    arquivosSelecionados.forEach(function (file, indice) {
        const item = document.createElement("div");
        item.classList.add("preview-item");

        const miniatura = document.createElement("div");
        miniatura.classList.add("preview-thumbnail");

        const informacoes = document.createElement("div");
        informacoes.classList.add("preview-info");

        const nome = document.createElement("div");
        nome.classList.add("preview-file");
        nome.textContent = file.name;

        const tamanho = document.createElement("div");
        tamanho.classList.add("preview-size");
        tamanho.textContent = formatarTamanho(file.size);

        const botaoRemover = document.createElement("button");
        botaoRemover.type = "button";
        botaoRemover.classList.add("preview-remove");
        botaoRemover.textContent = "×";
        botaoRemover.setAttribute(
            "aria-label",
            "Remover " + file.name
        );

        botaoRemover.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();

            removerArquivo(indice);
        });

        informacoes.appendChild(nome);
        informacoes.appendChild(tamanho);

        if (file.type.startsWith("image/")) {
            const imagem = document.createElement("img");
            imagem.classList.add("preview-image");

            const reader = new FileReader();

            reader.onload = function (event) {
                imagem.src = event.target.result;
            };

            reader.readAsDataURL(file);

            miniatura.appendChild(imagem);
        } else {
            const icone = document.createElement("div");
            icone.classList.add("preview-document");
            icone.textContent = "📄";

            miniatura.appendChild(icone);
        }

        item.appendChild(miniatura);
        item.appendChild(informacoes);
        item.appendChild(botaoRemover);

        previewLista.appendChild(item);
    });

    const quantidade = arquivosSelecionados.length;

    previewStatus.textContent =
        quantidade === 1
            ? "✅ 1 arquivo pronto para envio"
            : `✅ ${quantidade} arquivos prontos para envio`;
}

/* Seleção pelo clique */
inputArquivo.addEventListener("change", function () {
    adicionarArquivos(this.files);
});

/* Drag and drop */
uploadArea.addEventListener("dragover", function (event) {
    event.preventDefault();
    uploadArea.classList.add("dragging");
});

uploadArea.addEventListener("dragleave", function () {
    uploadArea.classList.remove("dragging");
});

uploadArea.addEventListener("drop", function (event) {
    event.preventDefault();
    uploadArea.classList.remove("dragging");

    adicionarArquivos(event.dataTransfer.files);
});

/* Limpa a lista quando o formulário for resetado */
if (form) {
    form.addEventListener("reset", function () {
        arquivosSelecionados = [];
        atualizarInputArquivo();
        mostrarPreviews();
    });
}
/* ==========================================================
   ENVIO DO FORMULÁRIO
   Valida os dados, salva no Supabase e abre o WhatsApp.
========================================================== */

if (form) {

    form.addEventListener("submit", async function (event) {

        /* Impede o recarregamento da página */
        event.preventDefault();


        /* ======================================================
           CAPTURA DOS DADOS
        ======================================================= */

        const formData = new FormData(form);

        const nome = String(formData.get("nome") || "").trim();
        const empresa = String(formData.get("empresa") || "").trim();
        const email = String(formData.get("email") || "").trim();
        const telefone = String(formData.get("telefone") || "").trim();
        const servico = String(formData.get("servico") || "").trim();
        const descricao = String(formData.get("descricao") || "").trim();

        const arquivos = formData
            .getAll("arquivo")
            .filter(function (arquivo) {
                return arquivo instanceof File && arquivo.size > 0;
            })
            .slice(0, 5);


        /* ======================================================
           VALIDAÇÃO DO NOME
           Exige nome e sobrenome.
        ======================================================= */

        const partesNome = nome
            .split(" ")
            .filter(function (parte) {
                return parte.length >= 2;
            });

        if (partesNome.length < 2) {

            alert("Por favor, informe seu nome e sobrenome.");

            return;

        }


        /* ======================================================
           VALIDAÇÃO DO E-MAIL
        ======================================================= */

        const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailValido.test(email)) {

            alert("Por favor, informe um e-mail válido.");

            return;

        }


        /* ======================================================
           VALIDAÇÃO DO TELEFONE
           Aceita telefone com 10 ou 11 números.
        ======================================================= */

        const telefoneLimpo = telefone.replace(/\D/g, "");

        if (
            telefoneLimpo.length !== 10 &&
            telefoneLimpo.length !== 11
        ) {

            alert(
                "Informe um telefone válido com DDD. Exemplo: 11999999999"
            );

            return;

        }


        /* ======================================================
           VALIDAÇÃO DO SERVIÇO
        ======================================================= */

        if (!servico) {

            alert("Selecione o serviço desejado.");

            return;

        }


        /* ======================================================
           VALIDAÇÃO DA DESCRIÇÃO
        ======================================================= */

        if (descricao.length < 10) {

            alert(
                "Descreva sua necessidade com pelo menos 10 caracteres."
            );

            return;

        }


        /* ======================================================
           BOTÃO DO FORMULÁRIO
        ======================================================= */

        const botaoEnviar = form.querySelector(
            'button[type="submit"]'
        );

        const textoOriginal = botaoEnviar
            ? botaoEnviar.textContent
            : "Solicitar orçamento";


        /* Bloqueia o botão para evitar envio duplicado */
        if (botaoEnviar) {

            botaoEnviar.disabled = true;

            botaoEnviar.textContent = "Enviando solicitação...";

        }


        /* ======================================================
           ABRE UMA ABA PARA O WHATSAPP
           Isso evita bloqueio do navegador após o await.
        ======================================================= */

        const abaWhatsApp = window.open("", "_blank");


        /* ======================================================
           DADOS QUE SERÃO SALVOS NO SUPABASE
        ======================================================= */


        /* ==========================================================
   ENVIO DO ARQUIVO PARA O SUPABASE STORAGE
========================================================== */

        /* =====================================================
   UPLOAD DE ATÉ 5 ARQUIVOS
===================================================== */

        const caminhosArquivos = [];

        if (arquivos.length > 0) {

            const urlProjeto = SUPABASE_URL.replace(/\/rest\/v1\/?$/, "");

            for (let indice = 0; indice < arquivos.length; indice++) {

                const arquivoAtual = arquivos[indice];

                const nomeSeguro = arquivoAtual.name
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .replace(/[^a-zA-Z0-9._-]/g, "_");

                const nomeUnico =
                    `${Date.now()}-${indice}-${nomeSeguro}`;

                const caminhoArquivo =
                    `orcamentos/${nomeUnico}`;

                const caminhoCodificado = caminhoArquivo
                    .split("/")
                    .map(encodeURIComponent)
                    .join("/");

                const respostaUpload = await fetch(
                    `${urlProjeto}/storage/v1/object/desenhos%20UR/${caminhoCodificado}`,
                    {
                        method: "POST",

                        headers: {
                            "apikey": SUPABASE_KEY,
                            "Authorization": `Bearer ${SUPABASE_KEY}`,
                            "Content-Type":
                                arquivoAtual.type ||
                                "application/octet-stream"
                        },

                        body: arquivoAtual
                    }
                );

                if (!respostaUpload.ok) {

                    const erroUpload = await respostaUpload.text();

                    console.error(
                        `Erro ao enviar ${arquivoAtual.name}:`,
                        erroUpload
                    );

                    alert(
                        `Não foi possível enviar o arquivo: ${arquivoAtual.name}`
                    );

                    return;
                }

                caminhosArquivos.push({
                    nome: arquivoAtual.name,
                    caminho: caminhoArquivo
                });
            }
        }

        const dados = {

            nome: nome,

            empresa: empresa || null,

            email: email,

            telefone: telefone,

            servico: servico,

            descricao: descricao,

            /*
              Por enquanto o arquivo não está sendo enviado
              para o Storage do Supabase.

              O campo permanece vazio até configurarmos
              o armazenamento dos arquivos.
            */
            arquivo_url:
                caminhosArquivos.length > 0
                    ? JSON.stringify(caminhosArquivos)
                    : null

        };


        try {

            /* ==================================================
               ENVIO PARA O SUPABASE
            =================================================== */

            const resposta = await fetch(
                `${SUPABASE_URL}/orcamentos`,
                {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json",

                        "apikey": SUPABASE_KEY,

                        "Authorization": `Bearer ${SUPABASE_KEY}`,

                        "Prefer": "return=minimal"

                    },

                    body: JSON.stringify(dados)

                }
            );


            /* ==================================================
               TRATAMENTO DE ERRO DO SUPABASE
            =================================================== */

            if (!resposta.ok) {

                const detalhesErro = await resposta.text();

                console.error(
                    "Erro ao salvar no Supabase:",
                    detalhesErro
                );

                throw new Error(
                    "Não foi possível salvar a solicitação."
                );

            }

            /* =====================================================
   ENVIO AUTOMÁTICO DE E-MAIL
===================================================== */

            const urlBaseSupabase = SUPABASE_URL.replace(
                /\/rest\/v1\/?$/,
                ""
            );

            const respostaEmail = await fetch(
                `${urlBaseSupabase}/functions/v1/enviar-orcamento`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "apikey": SUPABASE_KEY,
                        "Authorization": `Bearer ${SUPABASE_KEY}`
                    },

                    body: JSON.stringify({
                        nome: nome,
                        empresa: empresa,
                        email: email,
                        telefone: telefone,
                        servico: servico,
                        descricao: descricao,
                        arquivos: caminhosArquivos
                    })
                }
            );

            if (!respostaEmail.ok) {
                const detalhesEmail = await respostaEmail.text();

                console.error(
                    "A solicitação foi salva, mas o e-mail não foi enviado:",
                    detalhesEmail
                );

                alert(
                    "A solicitação foi salva, mas houve um erro no envio do e-mail."
                );
            } else {
                console.log("E-mail enviado com sucesso.");
            }

            /* ==================================================
               MENSAGEM PARA O WHATSAPP
            =================================================== */

            let nomeArquivo = "Nenhum arquivo selecionado";

            if (
                arquivo &&
                arquivo instanceof File &&
                arquivo.name
            ) {

                nomeArquivo = arquivo.name;

            }


            const mensagem = `
Olá, gostaria de solicitar um orçamento na Usinagem Rodrigues.

Nome: ${nome}
Empresa: ${empresa || "Não informada"}
E-mail: ${email}
Telefone: ${telefone}
Serviço: ${servico}
Arquivo selecionado: ${nomeArquivo}

Descrição do projeto:
${descricao}
            `.trim();


            /* Número oficial da empresa */
            const numeroWhatsApp = "5511934410171";


            /* Cria o endereço do WhatsApp */
            const urlWhatsApp =
                `https://wa.me/${numeroWhatsApp}` +
                `?text=${encodeURIComponent(mensagem)}`;


            /* ==================================================
               SUCESSO
            =================================================== */

            alert(
                "Solicitação salva com sucesso! Você será direcionado para o WhatsApp."
            );


            /* Direciona a aba aberta para o WhatsApp */
            if (abaWhatsApp) {

                abaWhatsApp.location.href = urlWhatsApp;

            } else {

                /* Alternativa caso o navegador bloqueie a aba */
                window.location.href = urlWhatsApp;

            }


            /* Limpa os campos depois do sucesso */
            form.reset();


        } catch (erro) {

            console.error(
                "Erro no envio do orçamento:",
                erro
            );


            /* Fecha a aba vazia caso aconteça algum erro */
            if (abaWhatsApp) {

                abaWhatsApp.close();

            }


            alert(
                "Não foi possível enviar sua solicitação. Verifique sua conexão e tente novamente."
            );


        } finally {

            /* ==================================================
               REATIVA O BOTÃO
            =================================================== */

            if (botaoEnviar) {

                botaoEnviar.disabled = false;

                botaoEnviar.textContent = textoOriginal;

            }

        }

    });

}

/* =====================================================
   SEÇÃO DE PRODUTOS
   - Exibe produtos extras
   - Abre imagens em um modal
====================================================== */

document.addEventListener("DOMContentLoaded", function () {

    /* BOTÃO VER TODOS OS PRODUTOS */

    const btnVerProdutos =
        document.getElementById("btnVerProdutos");

    const produtosExtras =
        document.querySelectorAll(".produto-extra");

    if (btnVerProdutos) {

        btnVerProdutos.addEventListener(
            "click",
            function () {

                const estaAberto =
                    btnVerProdutos.getAttribute(
                        "aria-expanded"
                    ) === "true";

                produtosExtras.forEach(function (produto) {

                    produto.classList.toggle(
                        "produto-visivel",
                        !estaAberto
                    );

                });

                btnVerProdutos.setAttribute(
                    "aria-expanded",
                    String(!estaAberto)
                );

                btnVerProdutos.textContent =
                    estaAberto
                        ? "Ver todos os produtos"
                        : "Mostrar menos";

            }
        );

    }


    /* MODAL DE IMAGEM */

    const produtoModal =
        document.getElementById("produtoModal");

    const produtoModalImagem =
        document.getElementById("produtoModalImagem");

    const produtoModalTitulo =
        document.getElementById("produtoModalTitulo");

    const produtoModalFechar =
        document.getElementById("produtoModalFechar");

    const botoesProduto =
        document.querySelectorAll(
            ".produto-imagem-btn, .produto-saiba-mais"
        );


    function abrirProdutoModal(botao) {

        if (
            !produtoModal ||
            !produtoModalImagem ||
            !produtoModalTitulo
        ) {
            return;
        }

        const imagem =
            botao.dataset.imagem || "";

        const titulo =
            botao.dataset.titulo || "Produto";

        produtoModalImagem.src = imagem;
        produtoModalImagem.alt = titulo;
        produtoModalTitulo.textContent = titulo;

        produtoModal.classList.add("aberto");
        produtoModal.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

    }


    function fecharProdutoModal() {

        if (!produtoModal) {
            return;
        }

        produtoModal.classList.remove("aberto");
        produtoModal.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

        if (produtoModalImagem) {
            produtoModalImagem.src = "";
        }

    }


    botoesProduto.forEach(function (botao) {

        botao.addEventListener(
            "click",
            function () {
                abrirProdutoModal(botao);
            }
        );

    });


    if (produtoModalFechar) {

        produtoModalFechar.addEventListener(
            "click",
            fecharProdutoModal
        );

    }


    if (produtoModal) {

        produtoModal.addEventListener(
            "click",
            function (event) {

                if (event.target === produtoModal) {
                    fecharProdutoModal();
                }

            }
        );

    }


    document.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Escape") {
                fecharProdutoModal();
            }

        }
    );

});