import React, { Component } from 'react';
import * as interfaces from '../../../interfaces';
import './panel_element_settings.sass';

interface Props {
  element: any | null;
  onClose: () => void;
  onUpdate: (patch: Partial<interfaces.ElementImageTemplate>) => void;
}

interface State {
  conditionsFieldOpen: boolean;
  suggestionsOpen: boolean;
  hoveredSuggestion: interfaces.LogicalElementKind | null;
}

const LOGICAL_ELEMENT_SUGGESTIONS: {
  kind: interfaces.LogicalElementKind;
  label: string;
}[] = [
  { kind: 'variable', label: 'Переменные для выбора отсутствуют' },
  { kind: 'operator', label: 'Если / И' },
  { kind: 'value', label: 'Поле ввода значения' },
];

let conditionUidCounter = 1;
const nextConditionUid = () => conditionUidCounter++;

class PanelElementSettings extends Component<Props, State> {

  constructor(props: Props) {
    super(props);
    this.state = {
      conditionsFieldOpen: false,
      suggestionsOpen: false,
      hoveredSuggestion: null,
    };
  }

  componentDidUpdate(prevProps: Props) {
    if (prevProps.element?.uid !== this.props.element?.uid ||
        prevProps.element?.type !== this.props.element?.type) {
      if (this.state.conditionsFieldOpen ||
          this.state.suggestionsOpen ||
          this.state.hoveredSuggestion !== null) {
        this.setState({
          conditionsFieldOpen: false,
          suggestionsOpen: false,
          hoveredSuggestion: null,
        });
      }
    }
  }

  private isTaskElement(el: any): boolean {
    return el && el.type === 'element' && el.name === 'task';
  }

  private isPointerElement(el: any): boolean {
    return el && el.type === 'pointer';
  }

  private handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    this.props.onUpdate({ name: e.target.value });
  };

  private handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    this.props.onUpdate({ template: e.target.value } as any);
  };

  private toggleConditionsField = () => {
    this.setState((prev) => ({
      conditionsFieldOpen: !prev.conditionsFieldOpen,
      suggestionsOpen: false,
      hoveredSuggestion: null,
    }));
  };

  private toggleSuggestions = () => {
    this.setState((prev) => ({
      suggestionsOpen: !prev.suggestionsOpen,
      hoveredSuggestion: null,
    }));
  };

  private getConditions(): interfaces.ConditionItem[] {
    const el = this.props.element;
    return el && Array.isArray(el.conditions) ? el.conditions : [];
  }

  private updateConditions = (conditions: interfaces.ConditionItem[]) => {
    this.props.onUpdate({ conditions } as any);
  };

  private handleAddLogical = (kind: interfaces.LogicalElementKind) => {
    const conditions = this.getConditions();
    const item: interfaces.ConditionItem = {
      uid: nextConditionUid(),
      kind,
      value: kind === 'operator' ? 'Если' : '',
    };
    this.updateConditions([...conditions, item]);
    this.setState({ suggestionsOpen: false, hoveredSuggestion: null });
  };

  private handleConditionChange = (uid: number, value: string) => {
    const conditions = this.getConditions().map((item) =>
      item.uid === uid ? { ...item, value } : item
    );
    this.updateConditions(conditions);
  };

  private renderLogicalElement(item: interfaces.ConditionItem) {
    switch (item.kind) {
      case 'variable':
        return (
          <select
            value={item.value}
            onChange={(e) => this.handleConditionChange(item.uid, e.target.value)}
          >
            <option value="">Переменные для выбора отсутствуют</option>
          </select>
        );
      case 'operator':
        return (
          <select
            value={item.value}
            onChange={(e) => this.handleConditionChange(item.uid, e.target.value)}
          >
            <option value="Если">Если</option>
            <option value="И">И</option>
          </select>
        );
      case 'value':
        return (
          <input
            type="text"
            placeholder="Значение"
            value={item.value}
            onChange={(e) => this.handleConditionChange(item.uid, e.target.value)}
          />
        );
    }
  }

  render() {
    const { element, onClose } = this.props;
    const { conditionsFieldOpen, suggestionsOpen, hoveredSuggestion } = this.state;

    if (!element) return null;

    if (this.isPointerElement(element)) {
      const conditions = this.getConditions();

      return (
        <div className="element_settings">
          <div className="element_settings__header">
            <span className="element_settings__title">Настройки указателя</span>
            <button
              className="element_settings__close"
              onClick={onClose}
              aria-label="Закрыть"
            >×</button>
          </div>

          <div className="element_settings__body">
            <div className="element_settings__field">
              <label>ID</label>
              <input
                type="text"
                value={element.uid ?? ''}
                readOnly
              />
            </div>

            <button
              type="button"
              className="element_settings__add_condition"
              onClick={this.toggleConditionsField}
              aria-label="Добавить условные конструкции"
              title="Добавить условные конструкции"
            >+</button>

            {conditionsFieldOpen && (
              <div className="element_settings__conditions_field">
                {conditions.map((condition) => (
                  <div
                    key={condition.uid}
                    className="element_settings__condition"
                  >
                    {this.renderLogicalElement(condition)}
                  </div>
                ))}

                {suggestionsOpen && (
                  <div className="element_settings__suggestions">
                    {LOGICAL_ELEMENT_SUGGESTIONS.map((suggestion) => {
                      let className = 'element_settings__suggestion';
                      if (hoveredSuggestion !== null) {
                        className += hoveredSuggestion === suggestion.kind
                          ? ' element_settings__suggestion--active'
                          : ' element_settings__suggestion--dimmed';
                      }
                      return (
                        <button
                          type="button"
                          key={suggestion.kind}
                          className={className}
                          onMouseEnter={() => this.setState({
                            hoveredSuggestion: suggestion.kind
                          })}
                          onMouseLeave={() => this.setState({
                            hoveredSuggestion: null
                          })}
                          onClick={() => this.handleAddLogical(suggestion.kind)}
                        >{suggestion.label}</button>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  className="element_settings__add_logical"
                  onClick={this.toggleSuggestions}
                  aria-label="Добавить элемент логической конструкции"
                  title="Добавить элемент логической конструкции"
                >+</button>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (element.type !== 'element') return null;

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
