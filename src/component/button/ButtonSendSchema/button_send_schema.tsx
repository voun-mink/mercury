import React, { Component } from 'react';
import { appStore } from '../../../store/appStore';
import * as interfaces from '../../../interfaces';
import './button_send_schema.sass';   // если файл стилей уже есть — оставь как было

interface State {
  sending: boolean;
  lastResult: 'idle' | 'ok' | 'error';
}

class ButtonSendSchema extends Component<{}, State> {

  constructor(props: {}) {
    super(props);
    this.state = {
      sending: false,
      lastResult: 'idle',
    };
    this.handleSend = this.handleSend.bind(this);
  }

  async handleSend() {
    if (this.state.sending) return;   // защита от двойного клика

    const processMap: interfaces.ProcessMap = appStore.getProcessMap();

    // Простейшая валидация перед отправкой
    if (!processMap || !Array.isArray(processMap.elements) || processMap.elements.length === 0) {
      console.warn('Карта процесса пуста — отправлять нечего');
      this.setState({ lastResult: 'error' });
      return;
    }

    // Преобразование массива элементов в объект с полями elements и relations
    const payload = {
      elements: processMap.elements.filter((el) => el.type === 'element'),
      relations: processMap.elements.filter((el) => el.type === 'pointer'),
    };

    this.setState({ sending: true, lastResult: 'idle' });

    try {
      const response = await fetch('http://localhost:8080/api/process-map', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json().catch(() => null);
      console.log('Сервер ответил:', data);

      this.setState({ sending: false, lastResult: 'ok' });
    } catch (error) {
      console.error('Ошибка отправки карты процесса:', error);
      this.setState({ sending: false, lastResult: 'error' });
    }
  }

  render() {
    const { sending, lastResult } = this.state;

    return (
      <div className="button_send_schema">
        <button
          className="button_send_schema__btn"
          onClick={this.handleSend}
          disabled={sending}
        >
          {sending ? 'Отправка…' : 'Отправить схему'}
        </button>

        {lastResult === 'ok' && (
          <span className="button_send_schema__status button_send_schema__status_ok">
            Отправлено
          </span>
        )}
        {lastResult === 'error' && (
          <span className="button_send_schema__status button_send_schema__status_err">
            Ошибка
          </span>
        )}
      </div>
    );
  }
}

export default ButtonSendSchema;