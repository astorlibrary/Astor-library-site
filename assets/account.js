(() => {
  const auth = window.AstorAuth;
  if (!auth) return;

  let securityConfigPromise = null;
  let turnstileScriptPromise = null;
  const turnstileStates = new WeakMap();
  const SECURITY_WAIT_MS = 120_000;

  function safeNext(value, fallback = '/account/') {
    if (!value || !value.startsWith('/') || value.startsWith('//')) return fallback;
    try {
      const url = new URL(value, window.location.origin);
      return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : fallback;
    } catch {
      return fallback;
    }
  }

  function setStatus(element, message, kind = 'status') {
    if (!element) return;
    delete element.dataset.statusSource;
    element.textContent = message;
    element.dataset.kind = kind;
    element.hidden = !message;
    if (message && kind === 'error') element.focus();
  }

  function setSecurityStatus(element, message, kind = 'status') {
    setStatus(element, message, kind);
    if (element && message) element.dataset.statusSource = 'security';
  }

  function clearSecurityStatus(element) {
    if (element?.dataset.statusSource === 'security') setStatus(element, '');
  }

  function submitState(form, busy) {
    const button = form.querySelector('button[type="submit"]');
    if (!button) return;
    button.disabled = busy;
    button.setAttribute('aria-busy', String(busy));
  }

  function settleSecurityWait(state, token) {
    if (!state.resolveToken) return;
    window.clearTimeout(state.waitTimer);
    const resolve = state.resolveToken;
    state.resolveToken = null;
    state.waitTimer = null;
    state.tokenPromise = null;
    resolve(token || null);
  }

  function refreshSecurity(state) {
    if (!state?.turnstile || state.widget === undefined) return;
    window.setTimeout(() => {
      try {
        state.turnstile.reset(state.widget);
      } catch {
        // A concurrent automatic refresh may already have reset the widget.
      }
    }, 0);
  }

  function waitForSecurityToken(state) {
    if (state.token) return Promise.resolve(state.token);
    if (state.tokenPromise) return state.tokenPromise;
    state.tokenPromise = new Promise(resolve => {
      state.resolveToken = resolve;
      state.waitTimer = window.setTimeout(() => {
        state.tokenPromise = null;
        state.resolveToken = null;
        state.waitTimer = null;
        resolve(null);
      }, SECURITY_WAIT_MS);
    });
    return state.tokenPromise;
  }

  function securityConfig() {
    if (!securityConfigPromise) {
      securityConfigPromise = auth.configuration().catch(error => {
        securityConfigPromise = null;
        throw error;
      });
    }
    return securityConfigPromise;
  }

  function loadTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (turnstileScriptPromise) return turnstileScriptPromise;
    turnstileScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.addEventListener('load', () => resolve(window.turnstile), { once: true });
      script.addEventListener('error', () => reject(new Error('The account security check could not be loaded.')), { once: true });
      document.head.append(script);
    }).catch(error => {
      turnstileScriptPromise = null;
      throw error;
    });
    return turnstileScriptPromise;
  }

  async function prepareSecurity(form) {
    const container = form?.querySelector('[data-turnstile-action]');
    if (!container) return { required: false };
    const status = form.querySelector('[data-form-status]');
    let state = turnstileStates.get(form);
    if (!state) {
      state = {
        required: true,
        preparing: null,
        turnstile: null,
        widget: undefined,
        token: '',
        tokenPromise: null,
        resolveToken: null,
        waitTimer: null
      };
      turnstileStates.set(form, state);
    }
    if (state.required === false) return { required: false, state };
    if (state.widget !== undefined && state.turnstile) {
      return { required: true, turnstile: state.turnstile, state };
    }
    if (state.preparing) return state.preparing;

    const preparing = (async () => {
      const config = await securityConfig();
      if (!config.turnstileRequired) {
        container.hidden = true;
        state.required = false;
        return { required: false, state };
      }
      if (!config.turnstileSiteKey) throw new Error('The account security check has not been configured yet.');
      container.hidden = false;
      const turnstile = await loadTurnstile();
      if (!turnstile || typeof turnstile.render !== 'function') {
        throw new Error('The account security check could not be loaded.');
      }
      state.turnstile = turnstile;
      if (state.widget === undefined) {
        const availableWidth = Number(container.getBoundingClientRect?.().width || 0);
        state.widget = turnstile.render(container, {
          sitekey: config.turnstileSiteKey,
          action: container.dataset.turnstileAction,
          size: availableWidth > 0 && availableWidth < 300 ? 'compact' : 'flexible',
          theme: 'light',
          callback: token => {
            state.token = typeof token === 'string' ? token : '';
            if (!state.token) return;
            clearSecurityStatus(status);
            settleSecurityWait(state, state.token);
          },
          'error-callback': () => {
            state.token = '';
            setSecurityStatus(status, 'The security check could not be completed. It will retry automatically.', 'error');
          },
          'expired-callback': () => {
            state.token = '';
            setSecurityStatus(status, 'The security check expired. Complete it again.', 'error');
            refreshSecurity(state);
          },
          'timeout-callback': () => {
            state.token = '';
            setSecurityStatus(status, 'The security check timed out. Complete it again.', 'error');
            refreshSecurity(state);
          }
        });
      }
      return { required: true, turnstile, state };
    })().catch(error => {
      setSecurityStatus(status, error.message || 'The account security check could not be loaded.', 'error');
      return { required: true, unavailable: true, state };
    }).finally(() => {
      state.preparing = null;
    });
    state.preparing = preparing;
    return preparing;
  }

  function currentSecurityToken(security) {
    if (security.state?.token) return security.state.token;
    const token = security.turnstile?.getResponse(security.state?.widget) || '';
    if (token && security.state) {
      security.state.token = token;
      return token;
    }
    return '';
  }

  async function securityToken(form) {
    submitState(form, true);
    const security = await prepareSecurity(form);
    if (!security.required) return '';
    if (security.unavailable) {
      submitState(form, false);
      return null;
    }
    let token = currentSecurityToken(security);
    if (!token) {
      const status = form.querySelector('[data-form-status]');
      setSecurityStatus(status, 'Complete the security check above. This form will continue automatically.', 'status');
      token = await waitForSecurityToken(security.state);
      if (!token) {
        setSecurityStatus(status, 'The security check took too long. Complete it and try again.', 'error');
        submitState(form, false);
        refreshSecurity(security.state);
        return null;
      }
    }
    return token;
  }

  function resetSecurity(form) {
    const state = turnstileStates.get(form);
    if (!state || state.widget === undefined || !state.turnstile) return;
    state.token = '';
    settleSecurityWait(state, null);
    state.turnstile.reset(state.widget);
  }

  async function submit(form, action, body, status) {
    setStatus(status, '');
    submitState(form, true);
    try {
      return await auth.request(action, body);
    } catch (error) {
      setStatus(status, error.message, 'error');
      return null;
    } finally {
      submitState(form, false);
    }
  }

  function setupModes() {
    const buttons = [...document.querySelectorAll('[data-account-mode]')];
    const panels = [...document.querySelectorAll('[data-account-panel]')];
    if (!buttons.length || !panels.length) return;

    const show = mode => {
      buttons.forEach(button => {
        const active = button.dataset.accountMode === mode;
        button.setAttribute('aria-selected', String(active));
        button.tabIndex = active ? 0 : -1;
      });
      panels.forEach(panel => { panel.hidden = panel.dataset.accountPanel !== mode; });
      const activePanel = panels.find(panel => panel.dataset.accountPanel === mode);
      if (activePanel?.offsetParent !== null) prepareSecurity(activePanel.querySelector('form'));
      window.history.replaceState({}, '', `${window.location.pathname}?${new URLSearchParams({
        ...Object.fromEntries(new URLSearchParams(window.location.search)),
        mode
      })}`);
    };

    buttons.forEach((button, index) => {
      button.addEventListener('click', () => show(button.dataset.accountMode));
      button.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        const next = buttons[(index + direction + buttons.length) % buttons.length];
        show(next.dataset.accountMode);
        next.focus();
      });
    });
    const requested = new URLSearchParams(window.location.search).get('mode');
    show(requested === 'register' ? 'register' : 'signin');
  }

  function setupDeleteAccount(shell) {
    const form = shell.querySelector('[data-delete-account-form]');
    if (!form) return;
    const input = form.elements.confirmation;
    const password = form.elements.password;
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('[data-form-status]');
    let busy = false;
    const updateButton = () => {
      button.disabled = busy || input.value !== 'DELETE' || password.value.length < 8;
    };
    input.addEventListener('input', updateButton);
    password.addEventListener('input', updateButton);
    updateButton();

    form.addEventListener('submit', async event => {
      event.preventDefault();
      setStatus(status, '');
      if (input.value !== 'DELETE') {
        setStatus(status, 'Type DELETE in capital letters before deleting the account.', 'error');
        input.focus();
        return;
      }
      if (password.value.length < 8) {
        setStatus(status, 'Enter your current password before deleting the account.', 'error');
        password.focus();
        return;
      }
      busy = true;
      updateButton();
      button.setAttribute('aria-busy', 'true');
      try {
        const result = await auth.deleteAccount(input.value, form.elements.password.value);
        if (!result?.deleted) throw new Error('The account could not be deleted.');
        password.value = '';
        password.disabled = true;
        input.disabled = true;
        button.textContent = 'Account deleted';
        setStatus(status, result.message || 'Your account has been deleted.', 'success');
        window.setTimeout(() => window.location.replace('/'), 900);
      } catch (error) {
        busy = false;
        form.elements.password.value = '';
        button.removeAttribute('aria-busy');
        updateButton();
        setStatus(status, error.message || 'The account could not be deleted. Try again.', 'error');
      }
    });
  }

  async function setupAccountPage() {
    const shell = document.querySelector('[data-account-shell]');
    if (!shell) return;
    const forms = shell.querySelector('[data-account-forms]');
    const signedIn = shell.querySelector('[data-account-signed-in]');
    const loading = shell.querySelector('[data-account-loading]');
    const email = shell.querySelector('[data-account-email]');
    const consent = shell.querySelector('[data-current-consent]');
    let session;
    try {
      session = await auth.session();
    } catch (error) {
      session = { authenticated: false };
      setupModes();
      setStatus(shell.querySelector('[data-account-panel="signin"] [data-form-status]'), error.message || 'Your account status could not be checked. You can still try to sign in.', 'error');
    }
    loading.hidden = true;
    forms.hidden = session.authenticated;
    signedIn.hidden = !session.authenticated;
    if (session.authenticated) {
      email.textContent = session.email;
      consent.checked = Boolean(session.marketingConsent);
      shell.classList.add('is-dashboard');
      const introKicker = document.querySelector('[data-account-intro-kicker]');
      const introTitle = document.querySelector('[data-account-intro-title]');
      const introCopy = document.querySelector('[data-account-intro-copy]');
      if (introKicker) introKicker.textContent = 'Account';
      if (introTitle) introTitle.textContent = 'Your account';
      if (introCopy) introCopy.textContent = 'Your sign-in email, your email choice and your password.';
      setupDeleteAccount(shell);
    } else {
      if (!document.querySelector('[data-account-mode][aria-selected]')) setupModes();
      if (session.unavailable) {
        setStatus(shell.querySelector('[data-account-panel="signin"] [data-form-status]'), 'The account service is temporarily unavailable. You can retry signing in in a moment.', 'error');
      }
      prepareSecurity(shell.querySelector('[data-account-panel]:not([hidden]) form'));
    }

    const next = safeNext(new URLSearchParams(window.location.search).get('next'), '/account/');
    const signIn = shell.querySelector('[data-sign-in-form]');
    signIn?.addEventListener('submit', async event => {
      event.preventDefault();
      const turnstileToken = await securityToken(signIn);
      if (turnstileToken === null) return;
      const result = await submit(signIn, 'sign-in', {
        email: signIn.elements.email.value,
        password: signIn.elements.password.value,
        turnstileToken
      }, signIn.querySelector('[data-form-status]'));
      resetSecurity(signIn);
      if (result?.authenticated) window.location.assign(next);
    });

    const register = shell.querySelector('[data-register-form]');
    register?.addEventListener('submit', async event => {
      event.preventDefault();
      if (register.elements.password.value !== register.elements.password_confirm.value) {
        setStatus(register.querySelector('[data-form-status]'), 'The passwords do not match.', 'error');
        return;
      }
      const turnstileToken = await securityToken(register);
      if (turnstileToken === null) return;
      const result = await submit(register, 'sign-up', {
        email: register.elements.email.value,
        password: register.elements.password.value,
        marketingConsent: register.elements.marketing_consent.checked,
        next,
        turnstileToken
      }, register.querySelector('[data-form-status]'));
      resetSecurity(register);
      if (!result) return;
      if (result.authenticated) window.location.assign(next);
      else setStatus(register.querySelector('[data-form-status]'), result.message, 'success');
    });

    const consentForm = shell.querySelector('[data-consent-form]');
    consentForm?.addEventListener('submit', async event => {
      event.preventDefault();
      const result = await submit(consentForm, 'marketing-consent', {
        marketingConsent: consent.checked
      }, consentForm.querySelector('[data-form-status]'));
      if (result) setStatus(consentForm.querySelector('[data-form-status]'), 'Your email choice has been saved.', 'success');
    });

    const emailChangeForm = shell.querySelector('[data-email-change-form]');
    emailChangeForm?.addEventListener('submit', async event => {
      event.preventDefault();
      const status = emailChangeForm.querySelector('[data-form-status]');
      const result = await submit(emailChangeForm, 'update-email', {
        email: emailChangeForm.elements.email.value,
        password: emailChangeForm.elements.password.value
      }, status);
      emailChangeForm.elements.password.value = '';
      if (result) {
        emailChangeForm.elements.email.value = '';
        setStatus(status, result.message, 'success');
      }
    });
  }

  function setupRecovery() {
    const form = document.querySelector('[data-recovery-form]');
    if (!form) return;
    prepareSecurity(form);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const turnstileToken = await securityToken(form);
      if (turnstileToken === null) return;
      const result = await submit(form, 'recover', {
        email: form.elements.email.value,
        turnstileToken
      }, form.querySelector('[data-form-status]'));
      resetSecurity(form);
      if (result) setStatus(form.querySelector('[data-form-status]'), result.message, 'success');
    });
  }

  async function setupCallback() {
    const callback = document.querySelector('[data-auth-callback]');
    if (!callback) return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const flowId = params.get('sb_flow_id');
    const intermediateEmailChange = params.get('message') ===
      'Confirmation link accepted. Please proceed to confirm link sent to the other email';
    const next = safeNext(params.get('next'));
    if (!code && intermediateEmailChange) {
      setStatus(callback, 'First confirmation accepted. Now open the confirmation message sent to the other email address.', 'success');
      return;
    }
    if (!code) {
      setStatus(callback, 'This confirmation link is incomplete. Sign in or request another email.', 'error');
      return;
    }
    try {
      const result = await auth.request('exchange-code', { code, ...(flowId ? { flowId } : {}) });
      window.history.replaceState({}, '', '/account/callback/');
      setStatus(callback, 'Email confirmed. Opening your account…', 'success');
      if (result.authenticated) window.location.replace(next);
    } catch (error) {
      setStatus(callback, error.message, 'error');
    }
  }

  async function setupReset() {
    const form = document.querySelector('[data-reset-form]');
    if (!form) return;
    const status = form.querySelector('[data-form-status]');
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const flowId = params.get('sb_flow_id');
    if (code) {
      try {
        const session = await auth.request('exchange-code', { code, ...(flowId ? { flowId } : {}) });
        if (!session.canResetPassword) {
          throw new Error('This link does not authorise a password reset. Request a new reset email.');
        }
        window.history.replaceState({}, '', '/account/reset/');
      } catch (error) {
        setStatus(status, error.message, 'error');
        form.querySelector('fieldset').disabled = true;
        return;
      }
    } else {
      const session = await auth.session(true);
      if (!session.authenticated || !session.canResetPassword) {
        setStatus(status, 'This reset link is incomplete or has expired. Request a new one.', 'error');
        form.querySelector('fieldset').disabled = true;
        return;
      }
    }
    form.querySelector('fieldset').disabled = false;
    setStatus(status, 'Reset link accepted. Choose your new password.', 'success');
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (form.elements.password.value !== form.elements.password_confirm.value) {
        setStatus(status, 'The passwords do not match.', 'error');
        return;
      }
      const result = await submit(form, 'update-password', { password: form.elements.password.value }, status);
      if (result) {
        setStatus(status, result.message, 'success');
        window.setTimeout(() => window.location.assign('/account/'), 900);
      }
    });
  }

  setupAccountPage();
  setupRecovery();
  setupCallback();
  setupReset();
})();
