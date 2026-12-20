import React, { Component } from 'react';
import './panel_schema_settings.sass';

interface State {
  open: boolean;
  schemaName: string;
}

class PanelSchemaSettings extends Component<{}, State> {

  constructor(props: {}) {
    super(props);
    this.state = {
      open: false,
      schemaName: '',
    };
  }

  private toggle = () => {
    this.setState((prev) => ({ open: !prev.open }));
  };

  private handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    this.setState({ schemaName: e.target.value });
  };

  render() {
    const { open, schemaName } = this.state;

    return (
      <>
        {open && (
          <div className="schema_settings">
            <div className="schema_settings__header">
              <span className="schema_settings__title">Настройки схемы</span>
            </div>

            <div className="schema_settings__body">
              <div className="schema_settings__field">
                <label>Имя схемы</label>
                <input
                  type="text"
                  value={schemaName}
                  onChange={this.handleNameChange}
                />
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          className="schema_settings__toggle"
          onClick={this.toggle}
          aria-label={open ? 'Скрыть настройки схемы' : 'Показать настройки схемы'}
          title={open ? 'Скрыть настройки схемы' : 'Показать настройки схемы'}
        >{open ? '→' : '←'}</button>
      </>
    );
  }
}

export default PanelSchemaSettings;
