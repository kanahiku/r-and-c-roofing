import {
  FIELD_ERRORS,
  fieldFromApiError,
  submitErrorMessage,
  validateContactFields,
  type ContactFieldName,
} from '~/lib/form-validation';

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  getResponse: (id: string) => string;
};

const INVALID_FIELD_CLASS = 'border-red-600';
const VALID_FIELD_CLASS = 'border-black/15';

function asText(value: FormDataEntryValue | null) {
  return typeof value === 'string' ? value.trim() : '';
}

function fieldControl(form: HTMLFormElement, name: string) {
  return form.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[name="${name}"]`);
}

function setFieldError(form: HTMLFormElement, name: string, message: string) {
  const field = fieldControl(form, name);
  const errorEl = form.querySelector<HTMLElement>(`[data-field-error="${name}"]`);
  if (field) {
    field.setAttribute('aria-invalid', 'true');
    field.classList.add(INVALID_FIELD_CLASS);
    field.classList.remove(VALID_FIELD_CLASS);
  }
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
  }
}

function clearFieldError(form: HTMLFormElement, name: string) {
  const field = fieldControl(form, name);
  const errorEl = form.querySelector<HTMLElement>(`[data-field-error="${name}"]`);
  if (field) {
    field.removeAttribute('aria-invalid');
    field.classList.remove(INVALID_FIELD_CLASS);
    field.classList.add(VALID_FIELD_CLASS);
  }
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.classList.add('hidden');
  }
}

function clearAllFieldErrors(form: HTMLFormElement) {
  form.querySelectorAll<HTMLElement>('[data-field-error]').forEach((errorEl) => {
    const name = errorEl.dataset.fieldError;
    if (name) clearFieldError(form, name);
  });
}

function showFieldErrors(form: HTMLFormElement, errors: Partial<Record<ContactFieldName, string>>) {
  const names = Object.keys(errors) as ContactFieldName[];
  names.forEach((name) => {
    const message = errors[name];
    if (message) setFieldError(form, name, message);
  });
  const first = names[0] ? fieldControl(form, names[0]) : null;
  first?.focus();
}

function composeAddress(data: FormData) {
  const street = asText(data.get('street'));
  const address2 = asText(data.get('address2'));
  const city = asText(data.get('city'));
  const state = asText(data.get('state'));
  const zip = asText(data.get('zip'));
  const cityLine = [city, state].filter(Boolean).join(', ');
  const locality = [cityLine, zip].filter(Boolean).join(' ');
  return [street, address2, locality].filter(Boolean).join('\n');
}

function topicText(form: HTMLFormElement, data: FormData) {
  const topicField = form.querySelector<HTMLSelectElement>('[name="topic"]');
  return topicField?.selectedOptions[0]?.text?.trim() || asText(data.get('topic'));
}

function composeMessage(form: HTMLFormElement, data: FormData) {
  const address = composeAddress(data);
  const topicLabel = topicText(form, data);
  const message = asText(data.get('message'));
  const lines: string[] = [];
  if (address) lines.push(`Address:\n${address}`);
  if (topicLabel) lines.push(`Topic: ${topicLabel}`);
  if (message) lines.push(message);
  return lines.join('\n\n') || 'Contact form submission';
}

function loadTurnstile(): Promise<TurnstileApi> {
  const existing = (window as Window & { turnstile?: TurnstileApi }).turnstile;
  if (existing) return Promise.resolve(existing);

  return new Promise((resolve, reject) => {
    const ready = () => {
      const api = (window as Window & { turnstile?: TurnstileApi }).turnstile;
      if (api) resolve(api);
      else reject(new Error('Turnstile failed to load'));
    };

    const script = document.querySelector<HTMLScriptElement>('script[data-turnstile-api]');
    if (script) {
      script.addEventListener('load', ready, { once: true });
      script.addEventListener('error', () => reject(new Error('Turnstile failed to load')), { once: true });
      return;
    }

    const next = document.createElement('script');
    next.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    next.async = true;
    next.defer = true;
    next.dataset.turnstileApi = 'true';
    next.addEventListener('load', ready, { once: true });
    next.addEventListener('error', () => reject(new Error('Turnstile failed to load')), { once: true });
    document.head.appendChild(next);
  });
}

function showSubmitError(
  status: HTMLElement,
  text: string,
  offerPhone: boolean,
  phoneDisplay: string,
  phoneHref: string
) {
  const message: Node[] = [document.createTextNode(text)];

  if (offerPhone) {
    message.push(document.createTextNode(' You can also call '));
    if (phoneDisplay && phoneHref) {
      const link = document.createElement('a');
      link.href = phoneHref;
      link.textContent = phoneDisplay;
      link.className = 'underline hover:no-underline';
      message.push(link);
    } else {
      message.push(document.createTextNode('us'));
    }
    message.push(document.createTextNode('.'));
  }

  status.replaceChildren(...message);
  status.className = 'mt-4 text-left text-[14px] md:text-[15px] font-medium text-red-700';
  status.classList.remove('hidden');
}

async function awaitTurnstileToken(turnstile: TurnstileApi | undefined, widgetId: string, timeoutMs = 5000) {
  const deadline = Date.now() + timeoutMs;
  let token = widgetId && turnstile ? turnstile.getResponse(widgetId) : '';
  while (!token && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    token = widgetId && turnstile ? turnstile.getResponse(widgetId) : '';
  }
  return token;
}

async function bindContactForm() {
  const form = document.getElementById('contact-form') as HTMLFormElement | null;
  const status = document.getElementById('form-status');

  if (!form || !status || form.dataset.bound === 'true') return;
  form.dataset.bound = 'true';

  const slot = form.querySelector<HTMLElement>('[data-turnstile]');
  const sitekey = form.dataset.turnstileSitekey || '';
  const site = form.dataset.site || '';
  const phoneDisplay = form.dataset.phoneDisplay || '';
  const phoneHref = form.dataset.phoneHref || '';
  let widgetId = '';
  let turnstileUnavailable = false;

  if (!slot || !sitekey) {
    turnstileUnavailable = true;
    showSubmitError(
      status,
      'The spam protection is not configured, so your message cannot be sent.',
      true,
      phoneDisplay,
      phoneHref
    );
  } else {
    try {
      const turnstile = await loadTurnstile();
      widgetId = turnstile.render(slot, {
        sitekey,
        action: site,
        size: 'flexible',
        appearance: 'interaction-only',
        'refresh-expired': 'auto',
        'error-callback': () => {
          turnstileUnavailable = true;
          showSubmitError(
            status,
            'The spam check could not load. Please disable content blocking for this page and try again.',
            true,
            phoneDisplay,
            phoneHref
          );
        },
        callback: () => {
          turnstileUnavailable = false;
          if (status.textContent?.includes('spam check')) {
            status.textContent = '';
            status.classList.add('hidden');
          }
        },
      });
    } catch (error) {
      console.error(error);
      turnstileUnavailable = true;
      showSubmitError(
        status,
        'The spam check could not load, usually because a browser extension or network is blocking it.',
        true,
        phoneDisplay,
        phoneHref
      );
    }
  }

  form.addEventListener('input', (event) => {
    const target = event.target as HTMLElement | null;
    const name = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement ? target.name : '';
    if (name && name !== 'website') clearFieldError(form, name);
  });

  form.addEventListener('change', (event) => {
    const target = event.target as HTMLElement | null;
    if (target instanceof HTMLSelectElement && target.name) clearFieldError(form, target.name);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;
    const data = new FormData(form);

    if (asText(data.get('website'))) return;

    clearAllFieldErrors(form);
    status.classList.add('hidden');
    status.textContent = '';

    const hasZipField = Boolean(fieldControl(form, 'zip'));
    const hasStreetField = Boolean(fieldControl(form, 'street'));
    const hasAddress2Field = Boolean(fieldControl(form, 'address2'));
    const hasCityField = Boolean(fieldControl(form, 'city'));
    const hasStateField = Boolean(fieldControl(form, 'state'));
    const hasTopicField = Boolean(fieldControl(form, 'topic'));
    const messageField = fieldControl(form, 'message');
    const errors = validateContactFields({
      name: asText(data.get('name')),
      email: asText(data.get('email')),
      phone: asText(data.get('phone')),
      street: asText(data.get('street')),
      address2: asText(data.get('address2')),
      city: asText(data.get('city')),
      state: asText(data.get('state')),
      zip: asText(data.get('zip')),
      topic: asText(data.get('topic')),
      message: asText(data.get('message')),
      hasStreetField,
      hasAddress2Field,
      hasCityField,
      hasStateField,
      hasZipField,
      hasTopicField,
      hasMessageField: Boolean(messageField),
      messageRequired: Boolean(messageField?.hasAttribute('required')),
    });

    if (Object.keys(errors).length) {
      showFieldErrors(form, errors);
      return;
    }

    const endpoint = form.dataset.endpoint;
    const site = form.dataset.site;
    const turnstile = (window as Window & { turnstile?: TurnstileApi }).turnstile;

    if (!endpoint || !site) {
      showSubmitError(
        status,
        'This form is not set up correctly, so your message was not sent.',
        true,
        phoneDisplay,
        phoneHref
      );
      return;
    }

    if (submitButton) submitButton.disabled = true;
    status.className = 'mt-4 text-left text-[14px] md:text-[15px] font-medium text-muted';
    status.textContent = 'Sending…';
    status.classList.remove('hidden');

    const turnstileToken = await awaitTurnstileToken(turnstile, widgetId);
    if (!turnstileToken) {
      if (submitButton) submitButton.disabled = false;
      showSubmitError(
        status,
        turnstileUnavailable
          ? 'The spam check could not load, so your message was not sent.'
          : 'Please complete the spam check before sending.',
        turnstileUnavailable,
        phoneDisplay,
        phoneHref
      );
      return;
    }

    let succeeded = false;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          site,
          name: asText(data.get('name')),
          email: asText(data.get('email')),
          phone: asText(data.get('phone')),
          street: asText(data.get('street')),
          address2: asText(data.get('address2')),
          city: asText(data.get('city')),
          state: asText(data.get('state')),
          zip: asText(data.get('zip')),
          topic: topicText(form, data),
          message: composeMessage(form, data),
          pageUrl: window.location.href,
          website: asText(data.get('website')),
          turnstileToken,
        }),
      });

      const payload = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;

      if (res.ok && payload?.ok) {
        succeeded = true;
        status.textContent = "Thanks! We'll be in touch soon.";
        status.className = 'mt-4 text-left text-[14px] md:text-[15px] font-medium text-heading';
        form.reset();
        clearAllFieldErrors(form);
        if (widgetId && turnstile) turnstile.reset(widgetId);
        return;
      }

      const apiError = payload?.error || '';
      const field = apiError ? fieldFromApiError(apiError) : null;
      if (field) {
        status.classList.add('hidden');
        status.textContent = '';
        showFieldErrors(form, { [field]: FIELD_ERRORS[field] });
        return;
      }

      const { message, offerPhone } = submitErrorMessage(apiError, res.status);
      showSubmitError(status, message, offerPhone, phoneDisplay, phoneHref);
    } catch {
      const { message, offerPhone } = submitErrorMessage('', 0);
      showSubmitError(status, message, offerPhone, phoneDisplay, phoneHref);
    } finally {
      if (submitButton) submitButton.disabled = false;
      if (status.textContent) status.classList.remove('hidden');
      if (!succeeded && widgetId && turnstile) turnstile.reset(widgetId);
    }
  });
}

document.addEventListener('astro:page-load', bindContactForm);
