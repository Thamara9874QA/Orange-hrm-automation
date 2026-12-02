import { expect } from '@playwright/test';

/** Thin wrapper over APIRequestContext: asserts the status code and parses JSON. */
export class ApiClient {
  /** @param {import('@playwright/test').APIRequestContext} request */
  constructor(request) {
    this.request = request;
  }

  async #send(method, url, { expectedStatus = 200, ...options } = {}) {
    const response = await this.request[method](url, options);
    expect(response.status(), `${method.toUpperCase()} ${url}`).toBe(expectedStatus);
    const text = await response.text();
    return { response, body: text ? JSON.parse(text) : null };
  }

  get(url, options) {
    return this.#send('get', url, options);
  }

  post(url, data, options) {
    return this.#send('post', url, { data, expectedStatus: 201, ...options });
  }

  put(url, data, options) {
    return this.#send('put', url, { data, ...options });
  }

  patch(url, data, options) {
    return this.#send('patch', url, { data, ...options });
  }

  delete(url, options) {
    return this.#send('delete', url, options);
  }
}
