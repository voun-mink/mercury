import { Component } from "react";
import { Subscription } from "rxjs";
import { appStore } from "../../../store/appStore";

import BasketIcon from '../../../assets/basket_icon.svg';
import IndicatorIcon from '../../../assets/indicator_icon.svg';

interface ManagerState {
    indicationCreationPointer: boolean;
    deleteElement: boolean;
}

interface PanelToolFieldProps {
    refToolFieldRef: React.RefObject<HTMLDivElement | null>;
    refAddPointerRef: React.RefObject<HTMLDivElement | null>;
    refDelElementRef: React.RefObject<HTMLDivElement | null>;
}

class PanelToolField extends Component<PanelToolFieldProps, ManagerState> {

    private subscriptions: Subscription[] = [];

    constructor(props: PanelToolFieldProps) {
        super(props);
        this.state = {
            indicationCreationPointer: false,
            deleteElement: false
        };

        this.startingDrawLine = this.startingDrawLine.bind(this);
        this.actionDeletingElement = this.actionDeletingElement.bind(this); // <— добавили
    }

    componentDidMount() {
        // Подписка на все состояния создания
        const creationSub = appStore.creationStates$.subscribe({
        next: ({ indicationCreationPointer, deleteElement }) => {
            this.setState({ indicationCreationPointer, deleteElement });
        },
        });

        this.subscriptions = [creationSub];
    }

    componentWillUnmount() {
        this.subscriptions.forEach(sub => sub.unsubscribe());
        this.subscriptions = [];
    }

    startingDrawLine() {
        appStore.setindIcationCreationPointer(true);
    }

    actionDeletingElement() {
        // 1) Отправляем команду "удалить" — её поймает подписка в App
        appStore.setDeleteElement(true);

        // 2) Сразу же сбрасываем флаг, чтобы следующий клик снова сработал.
        //    Подписка в App обрабатывает значение синхронно,
        //    поэтому команда уже получена к моменту сброса.
        queueMicrotask(() => appStore.setDeleteElement(false));
    }

    render() {

        const { refToolFieldRef, refAddPointerRef, refDelElementRef } = this.props;

        return (
        <div
            ref={refToolFieldRef}
            className='tool_filed'
        >
            <div
                ref={refAddPointerRef}
            >
                <button className='button_add_pointer' onClick={this.startingDrawLine}>
                <img src={IndicatorIcon} />
                </button>
            </div>
            <div
                ref={refDelElementRef}
            >
                <button className='button_delete_element' onClick={this.actionDeletingElement}>
                <img src={BasketIcon} />
                </button>
            </div>
        </div>
        );
    }

}

export default PanelToolField;