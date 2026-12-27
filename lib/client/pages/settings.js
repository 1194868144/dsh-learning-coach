/**
 * Learning panel settings page: lecture model, Xiaomi MiMo TTS, and dataDir migration.
 *
 * Each section is a row that opens in place. The row itself carries the current
 * value, because "is this configured?" is the question people open this page to
 * answer; the controls only appear once they want to change something.
 */

/* global React, h */

import {
  MODEL_ROUTE,
  TTS_CONFIG_ROUTE,
  TTS_TEST_ROUTE,
  loadModelCatalog,
  readJsonResponse,
  requestDataDir,
} from '../api.js';
import { Icon, PALETTE_LIST, Select, usePalette } from '../components.js';

/** One fold row: summary on the surface, the form inside. */
function SettingsFold({ open = false, icon, title, desc, summary, children }) {
  return h('details', { className: 'dlc-fold', open: open || undefined },
    h('summary', { className: 'dlc-foldHead' },
      h('span', { className: 'dlc-foldIcon' }, h(Icon, { name: icon, size: 17 })),
      h('span', { className: 'dlc-foldText' },
        h('strong', null, title),
        summary?.text ? h('small', null, summary.text) : null,
      ),
      summary?.badge ? h('span', { className: 'dlc-foldTag' }, summary.badge) : null,
      h('span', { className: 'dlc-foldMark', 'aria-hidden': true },
        h(Icon, { name: 'plus', size: 14 }),
        h(Icon, { name: 'minus', size: 14 }),
      ),
    ),
    h('div', { className: 'dlc-foldBody' },
      desc ? h('p', { className: 'dlc-foldDesc' }, desc) : null,
      children,
    ),
  );
}

function speechForm(body = {}) {
  return {
    loading: false,
    providers: Array.isArray(body.providers) ? body.providers : [],
    provider: body.provider || 'mimo',
    key: '',
    baseURL: body.baseURL || '',
    resolvedBaseURL: body.resolvedBaseURL || '',
    model: body.model || body.defaultModel || '',
    defaultModel: body.defaultModel || '',
    voice: body.voice || '',
    defaultVoice: body.defaultVoice || '',
    format: body.format || body.audioFormat || 'wav',
    formats: Array.isArray(body.formats) ? body.formats : [],
    style: body.style || '',
    defaultStyle: body.defaultStyle || '',
    maxStyleChars: Number(body.maxStyleChars) || 1200,
    hasKey: Boolean(body.hasKey),
    requiresKey: Boolean(body.requiresKey),
    requiresBaseURL: Boolean(body.requiresBaseURL),
    supportsStyle: Boolean(body.supportsStyle),
    configured: Boolean(body.configured),
    reasonText: body.reasonText || '',
    error: '',
  };
}

export function SpeechSettings({ t, onSummary }) {
  const [form, setForm] = React.useState({ loading: true, providers: [], provider: 'mimo', key: '', baseURL: '', model: '', voice: '', format: 'wav', formats: [], style: '', defaultStyle: '', maxStyleChars: 1200, resolvedBaseURL: '', hasKey: false, configured: false, requiresKey: true, requiresBaseURL: false, supportsStyle: true, reasonText: '', error: '' });
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);
  const [testing, setTesting] = React.useState(false);
  const [testState, setTestState] = React.useState({ tone: '', message: '' });
  const [externalNotice, setExternalNotice] = React.useState(false);
  // What the server actually holds, as opposed to what is typed in the inputs.
  const [stored, setStored] = React.useState({ providerLabel: '', voice: '', configured: false });
  const previewRef = React.useRef(null);
  const previewAbortRef = React.useRef(null);
  const previewSerialRef = React.useRef(0);
  const aliveRef = React.useRef(true);
  const dirtyRef = React.useRef(false);
  const ownConfigEventRef = React.useRef(null);
  const markDirty = (value) => { dirtyRef.current = value; setDirty(value); };
  const stopPreview = React.useCallback(() => {
    const current = previewRef.current;
    previewRef.current = null;
    if (!current) return;
    current.audio.onended = null;
    current.audio.onerror = null;
    current.audio.pause();
    current.audio.removeAttribute?.('src');
    URL.revokeObjectURL(current.url);
  }, []);
  const cancelPreview = React.useCallback(() => {
    previewAbortRef.current?.abort();
    previewAbortRef.current = null;
    previewSerialRef.current += 1;
    stopPreview();
    setTesting(false);
  }, [stopPreview]);
  React.useEffect(() => {
    aliveRef.current = true;
    fetch(TTS_CONFIG_ROUTE, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
      .then((response) => response.json())
      .then((body) => {
        if (!aliveRef.current) return;
        if (!body.ok) throw new Error(body.error || 'config');
        setForm(speechForm(body));
        setStored({ providerLabel: body.providerLabel || '', voice: body.voice || '', configured: Boolean(body.configured) });
      })
      .catch((error) => { if (aliveRef.current) setForm((old) => ({ ...old, loading: false, error: error.message || String(error) })); });
    return () => {
      aliveRef.current = false;
      previewAbortRef.current?.abort();
      previewAbortRef.current = null;
      previewSerialRef.current += 1;
      stopPreview();
    };
  }, [stopPreview]);
  React.useEffect(() => {
    const onConfigChanged = (event) => {
      const body = event?.detail;
      if (!body?.ok) return;
      if (body === ownConfigEventRef.current) { ownConfigEventRef.current = null; return; }
      // The classroom dialog and this settings page can be mounted together.
      // A clean form follows the other panel; a dirty draft is never replaced
      // silently, because saving it later would overwrite the newer config.
      if (dirtyRef.current) { setExternalNotice(true); return; }
      cancelPreview();
      setForm(speechForm(body));
      setStored({ providerLabel: body.providerLabel || '', voice: body.voice || '', configured: Boolean(body.configured) });
      setExternalNotice(false);
      setTestState({ tone: '', message: '' });
      setSaved(false);
    };
    window.addEventListener('dlc:tts-config-changed', onConfigChanged);
    return () => window.removeEventListener('dlc:tts-config-changed', onConfigChanged);
  }, [cancelPreview]);
  const update = (patch) => { setSaved(false); markDirty(true); setForm((old) => ({ ...old, ...patch })); };
  const chooseProvider = (provider) => {
    const meta = form.providers.find((item) => item.id === provider) || {};
    cancelPreview();
    setTestState({ tone: '', message: '' });
    update({
      provider,
      key: '', baseURL: '', voice: '',
      model: meta.model || '', defaultModel: meta.model || '',
      format: meta.format || 'wav', formats: Array.isArray(meta.formats) ? meta.formats : [],
      requiresKey: Boolean(meta.requiresKey),
      requiresBaseURL: Boolean(meta.requiresBaseURL),
      supportsStyle: Boolean(meta.supportsStyle),
      configured: false,
      error: '',
    });
  };
  const submit = async (event) => {
    event.preventDefault();
    cancelPreview();
    setSaving(true);
    update({ error: '' });
    setTestState({ tone: '', message: '' });
    try {
      const payload = {
        provider: form.provider,
        baseURL: form.baseURL,
        model: form.model,
        voice: form.voice,
        format: form.format,
      };
      if (form.supportsStyle) payload.style = form.style;
      if (form.key.trim()) payload.apiKey = form.key.trim();
      const response = await fetch(TTS_CONFIG_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });
      const body = await response.json();
      if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
      setForm(speechForm(body));
      setStored({ providerLabel: body.providerLabel || '', voice: body.voice || '', configured: Boolean(body.configured) });
      markDirty(false);
      setExternalNotice(false);
      setSaved(true);
      // Other already-mounted panels (classroom tab) refresh from this event.
      ownConfigEventRef.current = body;
      window.dispatchEvent(new CustomEvent('dlc:tts-config-changed', { detail: body }));
    } catch (error) {
      update({ error: error.message || String(error) });
    } finally {
      setSaving(false);
    }
  };
  const testVoice = async () => {
    if (testing || dirty || !stored.configured) return;
    cancelPreview();
    const serial = previewSerialRef.current;
    const controller = new AbortController();
    previewAbortRef.current = controller;
    setTesting(true);
    setTestState({ tone: '', message: t('ttsTestPlaying') });
    let url = '';
    const isCurrent = () => aliveRef.current && serial === previewSerialRef.current && !controller.signal.aborted;
    try {
      const response = await fetch(TTS_TEST_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: '*/*' },
        credentials: 'same-origin',
        body: JSON.stringify({ text: t('ttsTestText') }),
        signal: controller.signal,
      });
      if (!isCurrent()) return;
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || `${response.status}`);
      }
      const blob = await response.blob();
      if (!isCurrent()) return;
      if (!blob.size) throw new Error(t('ttsTestEmpty'));
      url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      previewRef.current = { audio, url };
      audio.onended = () => {
        if (!isCurrent()) return;
        setTestState({ tone: 'ok', message: t('ttsTestOk', { format: form.format, bytes: blob.size }) });
        cancelPreview();
      };
      audio.onerror = () => {
        if (!isCurrent()) return;
        setTestState({ tone: 'error', message: t('ttsTestFailed') });
        cancelPreview();
      };
      await audio.play();
    } catch (error) {
      if (url) URL.revokeObjectURL(url);
      if (previewRef.current?.url === url) previewRef.current = null;
      if (previewAbortRef.current === controller) previewAbortRef.current = null;
      if (isCurrent()) {
        setTestState({ tone: 'error', message: error.message || String(error) });
        setTesting(false);
      }
    }
  };

  const summaryText = stored.configured
    ? t('settingsVoiceCurrent', { voice: `${stored.providerLabel}${stored.voice ? ` · ${stored.voice}` : ''}` })
    : t('ttsKeyMissingShort');
  const summaryBadge = stored.configured ? t('settingsVoiceReady') : t('settingsVoicePending');
  React.useEffect(() => { onSummary?.(summaryText, summaryBadge); }, [summaryText, summaryBadge, onSummary]);

  const providerOptions = form.providers.map((item) => ({ value: item.id, label: item.label }));
  const activeProvider = form.providers.find((item) => item.id === form.provider);
  const formatOptions = (form.formats.length ? form.formats : [form.format]).map((value) => ({ value, label: value.toUpperCase() }));
  const fields = h(React.Fragment, null,
    form.loading ? h('p', { className: 'dlc-muted' }, t('lectureLoading')) : null,
    !form.loading ? h('div', { className: `dlc-ttsReadiness ${form.configured ? 'is-ready' : 'is-missing'}`, role: 'status' },
      h('strong', null, form.configured ? t('settingsVoiceReady') : t('settingsVoicePending')),
      h('span', null, form.configured
        ? t('ttsReadinessReady', { provider: activeProvider?.label || form.provider, model: form.model, voice: form.voice || form.defaultVoice })
        : form.reasonText || t('ttsKeyMissing')),
    ) : null,
    !form.loading ? h('label', null, h('span', null, t('ttsProvider')),
      h(Select, {
        label: t('ttsProvider'),
        value: form.provider,
        options: providerOptions,
        onChange: chooseProvider,
      }),
    ) : null,
    activeProvider?.description ? h('p', { className: 'dlc-ttsHint' }, activeProvider.description) : null,
    h('label', null, h('span', null, form.requiresKey ? t('apiKey') : t('ttsKeyOptional')),
      h('input', {
        type: 'password', autoComplete: 'off', value: form.key,
        placeholder: form.hasKey ? t('apiKeySaved') : t(form.provider === 'mimo' ? 'apiKeyPlaceholder' : 'apiKeyLocalPlaceholder'),
        onChange: (event) => update({ key: event.target.value }),
      }),
    ),
    h('p', { className: 'dlc-ttsHint' }, form.requiresKey ? t('ttsKeyHint') : t('ttsKeyOptionalHint')),
    h('label', null, h('span', null, form.requiresBaseURL ? t('ttsBaseURLRequired') : t('baseURL')),
      h('input', {
        value: form.baseURL, placeholder: form.requiresBaseURL ? 'http://127.0.0.1:8880/v1' : (form.resolvedBaseURL || 'https://api.xiaomimimo.com/v1'),
        onChange: (event) => update({ baseURL: event.target.value }),
      }),
    ),
    h('p', { className: 'dlc-ttsHint' }, form.requiresBaseURL ? t('ttsBaseURLRequiredHint') : t('baseURLHint')),
    h('label', null, h('span', null, t('ttsModel')),
      h('input', {
        value: form.model, placeholder: form.defaultModel,
        onChange: (event) => update({ model: event.target.value }),
      }),
    ),
    h('p', { className: 'dlc-ttsHint' }, t('ttsModelHint')),
    h('label', null, h('span', null, t('voice')),
      h('input', {
        value: form.voice, placeholder: form.defaultVoice || t('voiceAuto'),
        onChange: (event) => update({ voice: event.target.value }),
      }),
    ),
    h('p', { className: 'dlc-ttsHint' }, form.requiresKey ? t('voiceHint') : t('ttsOpenAIVoiceHint')),
    form.formats.length > 1 ? h(React.Fragment, null,
      h('label', null, h('span', null, t('ttsFormat')),
        h(Select, {
          label: t('ttsFormat'),
          value: form.format,
          options: formatOptions,
          onChange: (format) => update({ format }),
        }),
      ),
      h('p', { className: 'dlc-ttsHint' }, t('ttsFormatHint')),
    ) : null,
    form.supportsStyle ? h(React.Fragment, null,
      h('label', null, h('span', null, t('ttsStyle')),
        h('textarea', {
          rows: 3, value: form.style, maxLength: form.maxStyleChars,
          placeholder: t('ttsStylePlaceholder'),
          onChange: (event) => update({ style: event.target.value }),
        }),
      ),
      h('p', { className: 'dlc-ttsHint' }, t('ttsStyleHint', { max: form.maxStyleChars })),
    ) : h('p', { className: 'dlc-ttsHint' }, t('ttsStyleUnsupported')),
    h('p', { className: 'dlc-ttsHint' }, t('settingsHint')),
  );
  return h('form', { className: 'dlc-settingsForm', onSubmit: submit },
    fields,
    form.error ? h('p', { className: 'dlc-ttsError', role: 'alert' }, form.error) : null,
    externalNotice ? h('p', { className: 'dlc-ttsHint', role: 'status' }, t('ttsExternalSaved')) : null,
    h('div', { className: 'dlc-ttsTestRow' },
      h('button', {
        className: 'dlc-button dlc-ttsTestButton', type: 'button',
        disabled: saving || testing || dirty || !stored.configured,
        onClick: testVoice,
      }, testing ? t('ttsTesting') : t('ttsTest')),
      h('span', { className: `dlc-ttsTestResult ${testState.tone ? `is-${testState.tone}` : ''}`, role: 'status' }, testState.message),
    ),
    dirty && stored.configured ? h('p', { className: 'dlc-ttsHint' }, t('ttsTestUnsaved')) : null,
    h('div', { className: 'dlc-settingsFormFoot' },
      h('span', { className: `dlc-settingsSaved ${saved ? 'is-visible' : ''}`, role: 'status' }, saved ? t('saved') : ''),
      h('button', { className: 'dlc-button dlc-primary', type: 'submit', disabled: saving }, saving ? t('saving') : t('save')),
    ),
  );
}

export function ModelSettings({ t, onSummary }) {
  const [form, setForm] = React.useState({
    loading: true, providers: [], current: null, provider: '', model: '', effort: '',
    source: null, errors: [], error: '',
  });
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  React.useEffect(() => {
    let alive = true;
    loadModelCatalog(
      (url, init) => fetch(url, init),
      { failed: t('lectureModelLoadFailed'), stale: t('lectureModelStale') },
      { sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)) },
    )
      .then((body) => {
        if (!alive) return;
        if (!body.ok) throw new Error(body.error || t('lectureModelLoadFailed'));
        const providers = Array.isArray(body.providers) ? body.providers : [];
        const current = body.current || null;
        const provider = providers.find((item) => item.id === current?.provider) || providers[0];
        const model = provider?.models.find((item) => item.id === current?.model) || provider?.models[0];
        const currentEffort = current?.provider === provider?.id && current?.model === model?.id
          && (model?.reasoning || []).some((item) => item.id === current?.reasoningEffort);
        setForm({
          loading: false,
          providers,
          current,
          provider: provider?.id || '',
          model: model?.id || '',
          effort: currentEffort ? current.reasoningEffort : model?.defaultEffort || '',
          source: body.source || null,
          errors: Array.isArray(body.errors) ? body.errors : [],
          error: '',
        });
      })
      .catch((error) => { if (alive) setForm((old) => ({ ...old, loading: false, error: error.message || String(error) })); });
    return () => { alive = false; };
  }, [t]);
  const update = (patch) => { setSaved(false); setForm((old) => ({ ...old, ...patch })); };
  const activeProvider = form.providers.find((item) => item.id === form.provider);
  const activeModel = activeProvider?.models.find((item) => item.id === form.model);
  const chooseProvider = (id) => {
    const provider = form.providers.find((item) => item.id === id);
    const model = provider?.models[0];
    update({ provider: id, model: model?.id || '', effort: model?.defaultEffort || '' });
  };
  const chooseModel = (id) => {
    const model = activeProvider?.models.find((item) => item.id === id);
    update({ model: id, effort: model?.defaultEffort || '' });
  };
  const submit = async (event) => {
    event.preventDefault();
    if (!form.provider || !form.model) return;
    setSaving(true);
    update({ error: '' });
    try {
      const response = await fetch(MODEL_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ provider: form.provider, model: form.model, reasoningEffort: form.effort }),
      });
      const body = await readJsonResponse(response, t('lectureModelLoadFailed'));
      if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
      setForm((old) => ({ ...old, current: body.current || old.current, source: body.source || old.source }));
      setSaved(true);
    } catch (error) {
      update({ error: error.message || String(error) });
    } finally {
      setSaving(false);
    }
  };

  const effortLabel = form.effort
    ? (activeModel?.reasoning || []).find((item) => item.id === form.effort)?.name || form.effort
    : '';
  const summaryText = form.loading
    ? t('lectureLoading')
    : (!form.provider || !form.model)
      ? t('lectureModelNeedPick')
      : [activeProvider?.name, activeModel?.name, effortLabel].filter(Boolean).join(' · ');
  const summaryBadge = form.source === 'default' ? t('lectureModelDefaultTag') : '';
  React.useEffect(() => { onSummary?.(summaryText, summaryBadge); }, [summaryText, summaryBadge, onSummary]);

  const providerOptions = form.providers.map((provider) => ({ value: provider.id, label: provider.name }));
  const modelOptions = (activeProvider?.models || []).map((model) => ({ value: model.id, label: model.name }));
  const effortOptions = activeModel?.reasoning?.length
    ? [{ value: '', label: t('lectureModelReasoningDefault') }]
      .concat(activeModel.reasoning.map((effort) => ({ value: effort.id, label: effort.name })))
    : [];

  const fields = h(React.Fragment, null,
    form.loading ? h('p', { className: 'dlc-muted' }, t('lectureLoading')) : null,
    !form.loading && form.providers.length === 0 ? h('p', { className: 'dlc-ttsHint' }, t('lectureModelEmpty')) : null,
    !form.loading && form.providers.length ? h('label', null,
      h('span', null, t('lectureModelProvider')),
      h(Select, {
        label: t('lectureModelProvider'),
        value: form.provider,
        options: providerOptions,
        onChange: chooseProvider,
      }),
    ) : null,
    !form.loading && activeProvider ? h('label', null,
      h('span', null, t('lectureModelName')),
      h(Select, {
        label: t('lectureModelName'),
        value: form.model,
        options: modelOptions,
        onChange: chooseModel,
      }),
    ) : null,
    !form.loading && activeModel?.reasoning?.length ? h('label', null,
      h('span', null, t('lectureModelReasoning')),
      h(Select, {
        label: t('lectureModelReasoning'),
        value: form.effort,
        options: effortOptions,
        onChange: (effort) => update({ effort }),
      }),
    ) : null,
    !form.loading && activeModel ? (activeModel.reasoning?.length
      ? h('p', { className: 'dlc-ttsHint' }, t('lectureModelReasoningHint'))
      : h('p', { className: 'dlc-ttsHint' }, t('lectureModelNoReasoning'))) : null,
    form.source === 'default' ? h('p', { className: 'dlc-ttsHint' }, t('lectureModelNotConfigured')) : null,
    !form.loading && form.errors.length ? h('div', { className: 'dlc-ttsError', role: 'alert' },
      h('p', null, t('lectureModelProviderErrors')),
      ...form.errors.map((message) => h('p', { key: message }, message)),
    ) : null,
    h('p', { className: 'dlc-ttsHint' }, t('lectureModelHint')),
  );
  return h('form', { className: 'dlc-settingsForm', onSubmit: submit },
    fields,
    form.error ? h('p', { className: 'dlc-ttsError', role: 'alert' }, form.error) : null,
    h('div', { className: 'dlc-settingsFormFoot' },
      h('span', { className: `dlc-settingsSaved ${saved ? 'is-visible' : ''}`, role: 'status' }, saved ? t('saved') : ''),
      h('button', { className: 'dlc-button dlc-primary', type: 'submit', disabled: saving || !form.provider || !form.model }, saving ? t('lectureModelSaving') : t('lectureModelSave')),
    ),
  );
}

export function DataDirSettings({ t, onSummary }) {
  const [info, setInfo] = React.useState(null);
  const [pathValue, setPathValue] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  const [notice, setNotice] = React.useState('');
  const [confirm, setConfirm] = React.useState(null);
  const mounted = React.useRef(true);
  const submitting = React.useRef(false);

  React.useEffect(() => {
    mounted.current = true;
    load();
    return () => { mounted.current = false; };
  }, []);

  function uiPath(value) {
    const clean = String(value || '').replace(/\\/g, '/').replace(/\/+$/, '');
    return /Windows/i.test(navigator.userAgent) ? clean.toLowerCase() : clean;
  }

  async function load() {
    try {
      const response = await requestDataDir(fetch);
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.ok) throw new Error(body.error || t('settingsDataFailed'));
      if (!mounted.current) return;
      setInfo(body);
      setPathValue(body.current);
    } catch (err) {
      if (mounted.current) setError(err instanceof Error ? err.message : String(err));
    }
  }

  async function waitFor(target) {
    for (let index = 0; index < 30; index += 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 500));
      if (!mounted.current) return false;
      try {
        const response = await requestDataDir(fetch, { timeoutMs: 5000 });
        if (!response.ok) continue;
        const body = await response.json();
        if (body?.ok && body.editable && uiPath(body.current) === uiPath(target)) {
          setInfo(body);
          setPathValue(body.current);
          setNotice(t('settingsDataSwitched'));
          return true;
        }
      } catch { /* the plugin is still restarting */ }
    }
    if (mounted.current) setError(t('settingsDataReloadTimeout'));
    return false;
  }

  async function submit(target, { adopt = false, reset = false } = {}) {
    // A form submit can be reported twice by browser automation and by
    // Enter plus click in quick succession. Only one move may run at a time.
    if (submitting.current) return;
    const next = String(target || '').trim();
    if (!reset && !next) {
      setError(t('settingsDataRequired'));
      return;
    }
    submitting.current = true;
    setBusy(true);
    setError('');
    setNotice('');
    setConfirm(null);
    let expected = next;
    try {
      let response;
      try {
        response = await requestDataDir(fetch, {
          method: 'POST',
          body: reset ? { reset: true } : { dataDir: next, adopt },
        });
      } catch {
        // Saving dataDir restarts the plugin and can close the request
        // before the response arrives. Poll for the new path instead.
        await waitFor(expected);
        return;
      }
      const body = await response.json().catch(() => ({}));
      if (response.ok && body.needsConfirmation) {
        setConfirm(body);
        return;
      }
      if (!response.ok || !body.ok) throw new Error(body.error || t('settingsDataFailed'));
      if (body.unchanged) {
        setNotice(t('settingsDataSame'));
        return;
      }
      expected = body.dataDir || expected;
      await waitFor(expected);
    } catch (err) {
      if (mounted.current) setError(err instanceof Error ? err.message : String(err));
    } finally {
      submitting.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  const current = info?.current || '—';
  const subjects = info?.subjects?.length || 0;
  const editable = Boolean(info?.editable);
  const summaryText = current;
  const summaryBadge = subjects > 0 ? t('settingsDataSubjects', { count: subjects }) : t('settingsDataEmpty');
  React.useEffect(() => { onSummary?.(summaryText, summaryBadge); }, [summaryText, summaryBadge, onSummary]);

  return h('div', { className: 'dlc-dataDirBody' },
    h('div', { className: 'dlc-dataDirCurrent' },
      h('div', { className: 'dlc-dataDirCurrentText' },
        h('span', { className: 'dlc-dataDirLabel' }, t('settingsDataCurrent')),
        h('code', { className: 'dlc-dataDirPath', title: current }, current),
      ),
      h('div', { className: 'dlc-dataDirTags' },
        h('span', { className: 'dlc-dataDirTag' }, subjects > 0 ? t('settingsDataSubjects', { count: subjects }) : t('settingsDataEmpty')),
        info?.isDefault ? h('span', { className: 'dlc-dataDirTag is-muted' }, t('settingsDataDefaultTag')) : null,
      ),
    ),
    h('p', { className: 'dlc-ttsHint' }, t('settingsDataHint')),
    !info && !error ? h('p', { className: 'dlc-ttsHint' }, t('loading')) : null,
    info && !editable ? h('p', { className: 'dlc-dataDirNotice is-warn' }, t('settingsDataUnavailable')) : null,
    h('form', {
      className: 'dlc-dataDirForm',
      onSubmit: (event) => { event.preventDefault(); submit(pathValue); },
    },
      h('label', { className: 'dlc-dataDirField' },
        h('span', null, t('settingsDataInput')),
        h('input', {
          type: 'text', value: pathValue, placeholder: t('settingsDataPlaceholder'),
          disabled: busy || !editable, spellCheck: false, autoComplete: 'off',
          onChange: (event) => { setPathValue(event.target.value); setError(''); setNotice(''); },
        }),
      ),
      h('div', { className: 'dlc-dataDirActions' },
        h('button', { className: 'dlc-button dlc-primary', type: 'submit', disabled: busy || !editable },
          busy ? t('settingsDataBusy') : t('settingsDataChoose')),
        h('button', {
          className: 'dlc-button dlc-dataDirGhost', type: 'button', disabled: busy || !editable,
          onClick: () => submit(info?.default, { reset: true }),
        }, t('settingsDataReset')),
      ),
    ),
    confirm ? h('div', { className: 'dlc-dataDirConfirm' },
      h('p', null, t('settingsDataTargetHasData', { count: confirm.subjects?.length || 0 })),
      h('code', { className: 'dlc-dataDirPath' }, confirm.dataDir),
      h('div', { className: 'dlc-dataDirActions' },
        h('button', { className: 'dlc-button dlc-primary', type: 'button', disabled: busy, onClick: () => submit(confirm.dataDir, { adopt: true }) }, t('settingsDataAdopt')),
        h('button', { className: 'dlc-button dlc-dataDirGhost', type: 'button', disabled: busy, onClick: () => setConfirm(null) }, t('settingsDataCancel')),
      ),
    ) : null,
    error ? h('p', { className: 'dlc-dataDirNotice is-error', role: 'alert' }, error) : null,
    notice ? h('p', { className: 'dlc-dataDirNotice is-ok', role: 'status' }, notice) : null,
  );
}

export function PaletteSettings({ palette, onChange, t, onSummary }) {
  const current = PALETTE_LIST.find((item) => item.id === palette) || PALETTE_LIST[0];
  const summaryText = t(current.labelKey);
  const summaryBadge = t('paletteCurrentBadge');
  React.useEffect(() => { onSummary?.(summaryText, summaryBadge); }, [summaryText, summaryBadge, onSummary]);

  return h('div', { className: 'dlc-paletteCards', role: 'radiogroup', 'aria-label': t('paletteTitle') },
    ...PALETTE_LIST.map((item) => {
      const selected = item.id === current.id;
      return h('button', {
        key: item.id,
        type: 'button',
        role: 'radio',
        'aria-checked': selected ? 'true' : 'false',
        className: `dlc-paletteCard${selected ? ' is-selected' : ''}`,
        onClick: () => onChange?.(item.id),
      },
        h('span', { className: 'dlc-palettePreview', style: { background: item.paper }, 'aria-hidden': true },
          h('i', { className: 'dlc-palettePreviewAccent', style: { background: item.swatch } }),
          h('i', { className: 'dlc-palettePreviewNight', style: { background: item.darkSwatch } }),
        ),
        h('span', { className: 'dlc-paletteCardBody' },
          h('strong', null, t(item.labelKey)),
          h('small', null, t(item.descKey)),
        ),
        selected ? h(Icon, { name: 'check', size: 15, className: 'dlc-paletteCardCheck' }) : null,
      );
    }),
  );
}

export function LearningSettings({ t }) {
  const [palette, setPalette] = usePalette();
  const [summaries, setSummaries] = React.useState({});
  const report = React.useCallback((key, text, badge) => {
    setSummaries((old) => {
      const previous = old[key];
      if (previous && previous.text === text && previous.badge === badge) return old;
      return { ...old, [key]: { text, badge } };
    });
  }, []);
  const reporters = React.useMemo(() => ({
    palette: (text, badge) => report('palette', text, badge),
    model: (text, badge) => report('model', text, badge),
    voice: (text, badge) => report('voice', text, badge),
    data: (text, badge) => report('data', text, badge),
  }), [report]);

  return h('section', { className: 'dlc-settingsPage', 'data-dlc-palette': palette },
    h('div', { className: 'dlc-settingsInner' },
      h('header', { className: 'dlc-settingsHead' },
        h('span', { className: 'dlc-slideKicker' }, 'LEARNING COACH'),
        h('h2', null, t('settingsTitle')),
        h('p', null, t('settingsIntro')),
      ),
      h('div', { className: 'dlc-foldList' },
        h(SettingsFold, {
          open: true,
          icon: 'palette',
          title: t('paletteTitle'),
          desc: t('paletteDesc'),
          summary: summaries.palette,
        }, h(PaletteSettings, { palette, onChange: setPalette, t, onSummary: reporters.palette })),
        h(SettingsFold, {
          open: true,
          icon: 'book',
          title: t('settingsModelTitle'),
          desc: t('settingsModelDesc'),
          summary: summaries.model,
        }, h(ModelSettings, { t, onSummary: reporters.model })),
        h(SettingsFold, {
          icon: 'volume',
          title: t('settingsVoiceTitle'),
          desc: t('settingsVoiceDesc'),
          summary: summaries.voice,
        }, h(SpeechSettings, { t, onSummary: reporters.voice })),
        h(SettingsFold, {
          icon: 'folder',
          title: t('settingsDataTitle'),
          desc: t('settingsDataDesc'),
          summary: summaries.data,
        }, h(DataDirSettings, { t, onSummary: reporters.data })),
      ),
      h('p', { className: 'dlc-settingsNote' }, t('settingsLocalOnly')),
    ),
  );
}
