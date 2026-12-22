import React, { Component } from "react";
import { Subscription } from 'rxjs';
import { appStore } from '../../../store/appStore';

import CreateStartEvent from '../../../assets/create_start_event.svg';
import CreateEndEvent from '../../../assets/create_end_event.svg';
import CreateGateway from '../../../assets/create_gateway.svg';
import CreateTask from '../../../assets/create_task.svg';

import TemplatesFunctionalBlock from '../../../assets/function_block_template.png';
import TemplateGateway from '../../../assets/gateway_template.png';
import FinalBlock from '../../../assets/final_block_template.png';

import PanelElementTypes, { PanelElementKind, PanelTypeButton } from '../PanelElementTypes/panel_element_types';

import {
  START_VIA_API_TEMPLATE,
  NETWORK_REQUEST_BLOCK_TEMPLATE,
  DATABASE_QUERY_BLOCK_TEMPLATE,
  EXCLUSIVE_GATEWAY_TEMPLATE,
  PARALLEL_GATEWAY_TEMPLATE,
  INCLUSIVE_GATEWAY_TEMPLATE,
} from '../../../images';

type TemplatePanelKind = 'functional' | 'gateway';

const FUNCTIONAL_TEMPLATE_ITEMS: PanelTypeButton[] = [
  { icon: START_VIA_API_TEMPLATE, label: 'Старт через API' },
  { icon: NETWORK_REQUEST_BLOCK_TEMPLATE, label: 'Сетевой запрос' },
  { icon: DATABASE_QUERY_BLOCK_TEMPLATE, label: 'Запрос к БД' },
];

const GATEWAY_TEMPLATE_ITEMS: PanelTypeButton[] = [
  { icon: EXCLUSIVE_GATEWAY_TEMPLATE, label: 'Эксклюзивный шлюз' },
  { icon: PARALLEL_GATEWAY_TEMPLATE, label: 'Параллельный шлюз' },
  { icon: INCLUSIVE_GATEWAY_TEMPLATE, label: 'Инклюзивный шлюз' },
];

interface ManagerState {
  createStartEvent: boolean;
  createEndEvent: boolean;
  createGateway: boolean;
  createTask: boolean;
  openTypesFor: PanelElementKind | null;
  openTemplatePanel: TemplatePanelKind | null;
}

interface PanelElementsProps {
    refPanelElementsRefProp: React.RefObject<HTMLDivElement | null>;
}

class PanelElements extends Component<PanelElementsProps, ManagerState> {

    private subscriptions: Subscription[] = [];

    constructor(props: PanelElementsProps) {
        super(props);
        this.state = {
            createStartEvent: false,
            createEndEvent: false,
            createGateway: false,
            createTask: false,
            openTypesFor: null,
            openTemplatePanel: null,
        };

        this.handleElementClick = this.handleElementClick.bind(this);
        this.handleTypeSelect = this.handleTypeSelect.bind(this);
        this.handleTemplatePanelClick = this.handleTemplatePanelClick.bind(this);
    }

    componentDidMount() {
        // Подписка на все состояния создания
        const creationSub = appStore.creationStates$.subscribe({
        next: ({ createStartEvent, createEndEvent, createGateway, createTask}) => {
            this.setState({ createStartEvent, createEndEvent, createGateway, createTask });
        },
        });

        this.subscriptions = [creationSub];
    }

    componentWillUnmount() {
        this.subscriptions.forEach(sub => sub.unsubscribe());
        this.subscriptions = [];
    }

    handleElementClick(type: PanelElementKind | 'end_event') {
        if (type === 'end_event') {
            appStore.startCreateEndEvent();
            return;
        }
        this.setState((prev) => ({
            openTypesFor: prev.openTypesFor === type ? null : type,
        }));
    }

    handleTypeSelect(type: PanelElementKind) {
        switch (type) {
            case 'start_event':
                appStore.startCreateStartEvent();
                break;
            case 'task':
                appStore.startCreateTask();
                break;
            case 'gateway':
                appStore.startCreateGateway();
                break;
        }
        this.setState({ openTypesFor: null });
    }

    handleTemplatePanelClick(kind: TemplatePanelKind) {
        this.setState((prev) => ({
            openTemplatePanel: prev.openTemplatePanel === kind ? null : kind,
        }));
    }

    render() {

        const { refPanelElementsRefProp } = this.props;
        const { openTypesFor, openTemplatePanel } = this.state;

        return (
            <>
                <div
                    id="app__panel_elements"
                    ref={refPanelElementsRefProp}
                >
                    <button
                        className="button_adding_item button_functional_block_templates"
                        onClick={() => this.handleTemplatePanelClick('functional')}
                    >
                        <img src={TemplatesFunctionalBlock} alt="Шаблоны функцунциональных блоков"/>
                    </button>
                    <button
                        className="button_adding_item button_gateway_templates"
                        onClick={() => this.handleTemplatePanelClick('gateway')}
                    >
                        <img src={TemplateGateway} alt="Шаблоны шлюзов"/>
                    </button>
                    <button className="button_adding_item button_final_block_templates">
                        <img src={FinalBlock} alt="Блок окончания схемы"/>
                    </button>
                </div>

                {openTypesFor && (
                    <PanelElementTypes
                        elementType={openTypesFor}
                        onSelect={this.handleTypeSelect}
                    />
                )}

                {openTemplatePanel === 'functional' && (
                    <PanelElementTypes items={FUNCTIONAL_TEMPLATE_ITEMS} />
                )}

                {openTemplatePanel === 'gateway' && (
                    <PanelElementTypes items={GATEWAY_TEMPLATE_ITEMS} />
                )}
            </>
        );
    }

}

export default PanelElements;
