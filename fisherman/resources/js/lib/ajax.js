/**
 * Función auxiliar para realizar peticiones HTTP asíncronas con fetch.
 * 
 * @param {Object} options
 * @param {string} options.url
 * @param {string} [options.method='GET']
 * @param {any} [options.data]
 * @returns {Promise<{ok: boolean, status: number, statusText: string, data: any}>}
 */
export async function ajax(options) {
    const { url, method = 'GET', data } = options;

    try {
        const fetchOptions = {
            method: method || 'GET',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
        };

        //Comprobar el tipo de peticion para incluir el body o no 
        if (method && method.toUpperCase() !== 'GET' && method.toUpperCase() !== 'HEAD' && data !== undefined) {
            fetchOptions.body = JSON.stringify(data);
        }

        let resp = await fetch(url, fetchOptions);

        if (resp.ok) {
            let json = await resp.json();
            return {
                ok: resp.ok,
                status: resp.status,
                statusText: resp.statusText,
                data: json,
            };
        } else {
            return {
                ok: resp.ok,
                status: resp.status,
                statusText: resp.statusText || 'Error de red',
                data: null,
            };
        }
    } catch (error) {
        return {
            ok: false,
            status: 0,
            statusText: 'Error de red',
            data: null,
        };
    }
}

export default ajax;
