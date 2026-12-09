/**
 * Learning panel settings page: lecture model, Xiaomi MiMo TTS, and dataDir migration.
 */

/* global React, h */

import {
  MODEL_ROUTE,
  TTS_CONFIG_ROUTE,
  loadModelCatalog,
  readJsonResponse,
  requestDataDir,
} from '../api.js';
import { Icon } from '../components.js';

export function SpeechSettings({ t, onSaved }) {
  const [form, setForm] = React.useState({ loading: true, key: '', baseURL: '', voice: '', resolvedBaseURL: '', hasKey: false, error: '' });
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  React.useEffect(() => {
    let alive = true;
    fetch(TTS_CONFIG_ROUTE, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
      .then((response) => response.json())
      .then((body) => {
        if (!alive) return;
        if (!body.ok) throw new Error(body.error || 'config');
        setForm({ loading: false, key: '', baseURL: body.baseURL || '', voice: body.voice || '', resolvedBaseURL: body.resolvedBaseURL || '', hasKey: body.hasKey, error: '' });
      })
      .catch((error) => { if (alive) setForm((old) => ({ ...old, loading: false, error: error.message || String(error) })); });
    return () => { alive = false; };
  }, []);
  const update = (patch) => { setSaved(false); setForm((old) => ({ ...old, ...patch })); };
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    update({ error: '' });
    try {
      const payload = { baseURL: form.baseURL, voice: form.voice };
      if (form.key.trim()) payload.apiKey = form.key.trim();
      const response = await fetch(TTS_CONFIG_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });
      const body = await response.json();
      if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
      if (typeof onSaved === 'function') onSaved(body);
      setForm((old) => ({ ...old, hasKey: body.hasKey ?? old.hasKey, key: '' }));
      setSaved(true);
    } catch (error) {
      update({ error: error.message || String(error) });
    } finally {
      setSaving(false);
    }
  };
  const fields = h(React.Fragment, null,
    form.loading ? h('p', { className: 'dlc-muted' }, t('lectureLoading')) : null,
    h('label', null, h('span', null, t('apiKey')),
      h('input', {
        type: 'password', autoComplete: 'off', value: form.key,
        placeholder: form.hasKey ? t('apiKeySaved') : t('apiKeyPlaceholder'),
        onChange: (event) => update({ key: event.target.value }),
      }),
    ),
    h('label', null, h('span', null, t('voice')),
      h('input', {
        value: form.voice,
        placeholder: t('voicePlaceholder'),
        onChange: (event) => update({ voice: event.target.value }),
      }),
    ),
    h('p', { className: 'dlc-ttsHint' }, t('voiceHint')),
    h('label', null, h('span', null, t('baseURL')),
      h('input', { value: form.baseURL, placeholder: form.resolvedBaseURL || 'https://api.xiaomimimo.com/v1', onChange: (event) => update({ baseURL: event.target.value }) }),
    ),
    h('p', { className: 'dlc-ttsHint' }, t('baseURLHint')),
    h('p', { className: 'dlc-ttsHint' }, t('settingsHint')),
  );
  return h('form', { className: 'dlc-settingsForm', onSubmit: submit },
    fields,
    form.error ? h('p', { className: 'dlc-ttsError', role: 'alert' }, form.error) : null,
    h('div', { className: 'dlc-settingsFormFoot' },
      h('span', { className: `dlc-settingsSaved ${saved ? 'is-visible' : ''}`, role: 'status' }, saved ? t('saved') : ''),
      h('button', { className: 'dlc-button dlc-primary', type: 'submit', disabled: saving }, saving ? t('saving') : t('save')),
    ),
  );
}

export function ModelSettings({ t, onSaved }) {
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
      if (typeof onSaved === 'function') onSaved(body.current || null);
      setForm((old) => ({ ...old, current: body.current || old.current, source: body.source || old.source }));
      setSaved(true);
    } catch (error) {
      update({ error: error.message || String(error) });
    } finally {
      setSaving(false);
    }
  };
  const fields = h(React.Fragment, null,
    form.loading ? h('p', { className: 'dlc-muted' }, t('lectureLoading')) : null,
    !form.loading && form.providers.length === 0 ? h('p', { className: 'dlc-ttsHint' }, t('lectureModelEmpty')) : null,
    !form.loading && form.providers.length ? h('label', null,
      h('span', null, t('lectureModelProvider')),
      h('select', { value: form.provider, onChange: (event) => chooseProvider(event.target.value) },
        ...form.providers.map((provider) => h('option', { key: provider.id, value: provider.id }, provider.name)),
      ),
    ) : null,
    !form.loading && activeProvider ? h('label', null,
      h('span', null, t('lectureModelName')),
      h('select', { value: form.model, onChange: (event) => chooseModel(event.target.value) },
        ...activeProvider.models.map((model) => h('option', { key: model.id, value: model.id }, model.name)),
      ),
    ) : null,
    !form.loading && activeModel?.reasoning?.length ? h('label', null,
      h('span', null, t('lectureModelReasoning')),
      h('select', { value: form.effort, onChange: (event) => update({ effort: event.target.value }) },
        h('option', { value: '' }, t('lectureModelReasoningDefault')),
        ...activeModel.reasoning.map((effort) => h('option', { key: effort.id, value: effort.id }, effort.name)),
      ),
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

export function DataDirSettings({ t }) {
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
  return h('article', { className: 'dlc-settingsCard dlc-settingsCardWide' },
    h('header', { className: 'dlc-settingsCardHead' },
      h('span', { className: 'dlc-settingsIcon' }, h(Icon, { name: 'folder', size: 18 })),
      h('div', null, h('h3', null, t('settingsDataTitle')), h('p', null, t('settingsDataDesc'))),
    ),
    h('div', { className: 'dlc-dataDirBody' },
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
    ),
  );
}

export function LearningSettings({ t }) {
  const [config, setConfig] = React.useState(null);
  React.useEffect(() => {
    let alive = true;
    fetch(TTS_CONFIG_ROUTE, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
      .then((response) => response.json())
      .then((body) => { if (alive && body.ok) setConfig(body); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return h('section', { className: 'dlc-settingsPage' },
    h('header', { className: 'dlc-settingsHead' },
      h('span', { className: 'dlc-slideKicker' }, 'LEARNING COACH'),
      h('h2', null, t('settingsTitle')),
      h('p', null, t('settingsIntro')),
    ),
    h('div', { className: 'dlc-settingsGrid' },
      h('article', { className: 'dlc-settingsCard' },
        h('header', { className: 'dlc-settingsCardHead' },
          h('span', { className: 'dlc-settingsIcon' }, h(Icon, { name: 'book', size: 18 })),
          h('div', null, h('h3', null, t('settingsModelTitle')), h('p', null, t('settingsModelDesc'))),
        ),
        h(ModelSettings, { t }),
      ),
      h('article', { className: 'dlc-settingsCard' },
        h('header', { className: 'dlc-settingsCardHead' },
          h('span', { className: 'dlc-settingsIcon' }, h(Icon, { name: 'volume', size: 18 })),
          h('div', null, h('h3', null, t('settingsVoiceTitle')), h('p', null, config?.voice ? t('settingsVoiceCurrent', { voice: config.voice }) : t('settingsVoiceDesc'))),
        ),
        h(SpeechSettings, { t, onSaved: setConfig }),
      ),
      h(DataDirSettings, { t }),
    ),
    h('p', { className: 'dlc-settingsNote' }, t('settingsLocalOnly')),
  );
}
