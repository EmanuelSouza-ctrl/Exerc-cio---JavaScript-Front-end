const IPINFO_TOKEN = 'c8070fef4c9383'; 
$(document).ready(function () {
    const $inputEndereçoIP = $('#inputEndereçoIP');
    const $btnObterIP = $('#btnObterIP');
    const $ipTableBody = $('#ipTable tbody');
    const $alertInfo = $('#alert-info');
    const $tabelaDiv = $('.tabela');
    let contador = 0;

    function Alerta(message, type) {
        const alertHtml = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="close" data-dismiss="alert" aria-label="Close">
                <span aria-hidden="true">&times;</span>
            </button>
        </div>`;
        $alertInfo.html(alertHtml);
    }

    function ipValido(ip) {
        const ippadrao = /^(\d{1,3}\.){3}\d{1,3}$/;
        return ippadrao.test(ip) && ip.split('.').every(octet => {
            const num = parseInt(octet);
            return num >= 0 && num <= 255;
        });
    }
    async function obterInfoIP() {
        const endreçoIP = $inputEndereçoIP.val().trim();
        if (endreçoIP === "") {
            Alerta('Por favor, digite um endereço IP.', 'warning');
            return;
        }
        if (!ipValido(endreçoIP)) {
            Alerta(`O endereço IP "${endreçoIP}" não é válido.`, 'danger');
            return;
        }
        
        const apiUrl = `https://ipinfo.io/${endreçoIP}/json?token=${IPINFO_TOKEN}`;
        
        try {
            $btnObterIP.prop('disabled', true).html('<i class="fa fa-spinner fa-spin"></i> Buscando...');
            const resposta = await fetch(apiUrl);
            const data = await resposta.json();

            if ((data.status && data.status >= 400) || data.error) {
                let errorMensagem = data.error ? data.error.errormessage : 'Não foi possível buscar as informações.';
                if (data.status === 401) {
                    errorMensagem = 'Token de API inválido.';
                }
                Alerta(`Erro na API Ipinfo: ${errorMensagem}`, 'danger');
                return;
            }

            Adicionar_Linha(data);
            $inputEndereçoIP.val('');

        } catch (error) {
            console.error('Erro na requisição Ipinfo:', error);
            Alerta('Erro de conexão. Verifique sua rede.', 'danger');
        } finally {
            $btnObterIP.prop('disabled', false).html('Pesquisar');
        }
    }
    function Adicionar_Linha(data) {
        contador++;
        const ip = data.ip || 'N/A';
        const organizaçao = data.org || (data.asn && data.asn.name ? data.asn.name : 'N/A');
        const pais = data.country || 'N/A';
        const cidade = data.city || 'N/A';
        const NovaLinha = `
            <tr id="linha-${contador}">
                <td>${ip}</td>
                <td>${organizaçao}</td>
                <td>${pais}</td>
                <td>${cidade}</td>
                <td>
                    <a href="#" class="clear-row" data-row-id="${contador}">
                        <i class="fa fa-times" style="font-size: 22px;"></i>
                    </a>
                </td>
            </tr>
        `;
        
        $ipTableBody.prepend(NovaLinha);
        $tabelaDiv.toggle($ipTableBody.find('tr').length > 0);
    }
    
    $btnObterIP.on('click', obterInfoIP);
    $inputEndereçoIP.on('keypress', function(e) {
        if (e.which === 13) {
            e.preventDefault(); 
            obterInfoIP();
        }
    });
    $ipTableBody.on('click', '.clear-row', function(e) {
        e.preventDefault();
        const IdLinha = $(this).data('row-id');
        $(`#linha-${IdLinha}`).remove();
        $tabelaDiv.toggle($ipTableBody.find('tr').length > 0);
    });
    $ipTableBody.empty();
});