

document.addEventListener("DOMContentLoaded", () => {

    // =========================================
    // 1. CONFIGURAÇÃO SUPABASE
    // =========================================

    const SUPABASE_URL =
        "https://kkcfwlczfdkvftrfbzeg.supabase.co";

    const SUPABASE_KEY =
        "sb_publishable_4V9SjvnLv-if3xJC0U48FA_zkbZkDBq";

    const TABELA = "usuarios";

    if (!window.supabase) {
        console.error("NEGATIVO: Biblioteca Supabase não carregada.");
        return;
    }

    const db = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );

    // =========================================
    // 2. ELEMENTOS HTML
    // =========================================

    const formulario = document.getElementById("formCliente");
    const status = document.getElementById("status");
    const btnSalvar = document.getElementById("btnSalvar");

    const grid = document.getElementById("dataGridView");
    const btnTestar = document.getElementById("btnTestarConexao");
    const btnAtualizar = document.getElementById("btnAtualizar");

    if (!formulario || !status || !btnSalvar || !grid) {
        console.error("NEGATIVO: Elementos HTML não encontrados.");
        return;
    }

    // =========================================
    // 3. MENSAGENS
    // =========================================

    function retornoPositivo(mensagem) {
        status.textContent = "POSITIVO: " + mensagem;
        status.className = "sucesso";
        console.log("POSITIVO:", mensagem);
    }

    function retornoNegativo(mensagem) {
        status.textContent = "NEGATIVO: " + mensagem;
        status.className = "erro";
        console.error("NEGATIVO:", mensagem);
    }

    function retornoCarregando(mensagem) {
        status.textContent = mensagem;
        status.className = "carregando";
    }

    function validarEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    }

    // =========================================
    // 4. PREENCHER DATAGRIDVIEW
    // =========================================

    function preencherDataGrid(usuarios) {

        const thead = grid.querySelector("thead");
        const tbody = grid.querySelector("tbody");

        if (!thead || !tbody) {
            throw new Error("Tabela precisa possuir thead e tbody.");
        }

        thead.replaceChildren();
        tbody.replaceChildren();

        if (usuarios.length === 0) {

            const tr = document.createElement("tr");
            const td = document.createElement("td");

            td.textContent = "Nenhum usuário cadastrado.";
            td.colSpan = 4;

            tr.appendChild(td);
            tbody.appendChild(tr);

            return;
        }

        const colunas = Object.keys(usuarios[0]);

        // Cabeçalho
        const trCabecalho = document.createElement("tr");

        colunas.forEach(coluna => {

            const th = document.createElement("th");
            th.textContent = coluna.toUpperCase();

            trCabecalho.appendChild(th);
        });

        thead.appendChild(trCabecalho);

        // Registros
        usuarios.forEach(usuario => {

            const tr = document.createElement("tr");

            colunas.forEach(coluna => {

                const td = document.createElement("td");

                const valor = usuario[coluna];

                td.textContent =
                    valor === null || valor === undefined
                        ? ""
                        : String(valor);

                tr.appendChild(td);
            });

            tbody.appendChild(tr);
        });
    }

    // =========================================
    // 5. CONSULTAR USUÁRIOS
    // =========================================

    async function consultarUsuarios() {

        retornoCarregando("Consultando usuários...");

        try {

            const { data, error } = await db
                .from(TABELA)
                .select("*");

            if (error) throw error;

            preencherDataGrid(data || []);

            retornoPositivo(
                "Consulta realizada! " +
                data.length + " usuário(s) encontrado(s)."
            );

            return true;

        } catch (erro) {

            retornoNegativo(
                "Falha na consulta: " + erro.message
            );

            return false;
        }
    }

    // =========================================
    // 6. CADASTRAR USUÁRIO
    // =========================================

    formulario.addEventListener("submit", async (evento) => {

        evento.preventDefault();

        if (btnSalvar.disabled) return;

        const nome = document.getElementById("nome")
            .value.trim();

        const email = document.getElementById("email")
            .value.trim().toLowerCase();

        const telefone = document.getElementById("telefone")
            .value.trim();

        if (!nome || !email || !telefone) {
            retornoNegativo("Preencha todos os campos.");
            return;
        }

        if (!validarEmail(email)) {
            retornoNegativo("Digite um e-mail válido.");
            return;
        }

        btnSalvar.disabled = true;

        retornoCarregando("Cadastrando usuário...");

        try {

            const { error } = await db
                .from(TABELA)
                .insert({
                    nome: nome,
                    email: email,
                    telefone: telefone
                });

            if (error) throw error;

            formulario.reset();

            // Atualizar a grade
            const consultaOK = await consultarUsuarios();

            if (consultaOK) {
                retornoPositivo(
                    "Usuário cadastrado e exibido com sucesso!"
                );
            } else {
                retornoPositivo(
                    "Usuário cadastrado, mas não foi possível atualizar a grade."
                );
            }

        } catch (erro) {

            retornoNegativo(
                "Não foi possível cadastrar: " + erro.message
            );

        } finally {

            btnSalvar.disabled = false;

        }
    });

    // =========================================
    // 7. TESTAR CONEXÃO
    // =========================================

    async function testarConexao() {

        if (btnTestar) btnTestar.disabled = true;

        retornoCarregando("Testando conexão com Supabase...");

        try {

            const { error } = await db
                .from(TABELA)
                .select("*")
                .limit(1);

            if (error) throw error;

            retornoPositivo(
                "Conexão com Supabase estabelecida!"
            );

        } catch (erro) {

            retornoNegativo(
                "Falha na conexão: " + erro.message
            );

        } finally {

            if (btnTestar) btnTestar.disabled = false;

        }
    }

    // =========================================
    // 8. BOTÕES
    // =========================================

    if (btnTestar) {
        btnTestar.addEventListener("click", testarConexao);
    }

    if (btnAtualizar) {
        btnAtualizar.addEventListener(
            "click",
            consultarUsuarios
        );
    }

    // =========================================
    // 9. INICIALIZAÇÃO
    // =========================================

    console.log("Sistema de usuários iniciado.");

    consultarUsuarios();

});
