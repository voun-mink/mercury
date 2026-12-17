import React, { Component } from 'react';
import * as interfaces from '../../../interfaces';
import './panel_element_settings.sass';

interface Props {
  element: any | null;
  onClose: () => void;
  onUpdate: (patch: Partial<interfaces.ElementImageTemplate>) => void;
}

class PanelElementSettings extends Component<Props> {

  private isTaskElement(el: any): boolean {
    return el && el.type === 'element' && el.name === 'task';
  }

  private handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    this.props.onUpdate({ name: e.target.value });
  };

  private handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    this.props.onUpdate({ template: e.target.value } as any);
  };

  render() {
    const { element, onClose, onUpdate } = this.props;

    // Ничего не рендерим, если выбран pointer или ничего не выбрано
    if (!element || element.type !== 'element') return null;

    // Если end_event не должен открывать меню — раскомментируй:
    // if (element.name === 'end_event') return null;

    return (
      <div className="element_settings">
        <div className="element_settings__header">
          <span className="element_settings__title">Настройки элемента</span>
          <button
            className="element_settings__close"
            onClick={onClose}
            aria-label="Закрыть"
          >×</button>
        </div>

        <div className="element_settings__body">

          <div className="element_settings__field">
            <label>Имя элемента</label>
            <input
              type="text"
              value={element.name ?? ''}
              onChange={this.handleNameChange}
            />
          </div>

          <div className="element_settings__field">
            <label>ID</label>
            <input
              type="text"
              value={element.uid ?? ''}
              readOnly
            />
          </div>

          {this.isTaskElement(element) && (
            <div className="element_settings__field">
              <label>Шаблоны</label>
              <select
                value={element.template ?? ''}
                onChange={this.handleTemplateChange}
              >
                <option value="">— выберите шаблон —</option>
                <option value="task_schema">Задача схемы</option>
                <option value="data_fetch">Получение данных</option>
                <option value="db_connection">Соединение с БД</option>
              </select>
            </div>
          )}

        </div>
      </div>
    );
  }
}

export default PanelElementSettings;