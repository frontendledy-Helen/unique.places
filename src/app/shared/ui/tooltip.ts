import { Directive, inject,  ElementRef, input, OnDestroy, Renderer2 } from '@angular/core';


@Directive({
  selector: '[appTooltip]',
//создадим событие: при котором будут вызываться методы show() и hide()
  host: {
    '(mouseenter)': 'show()', //вызов Ф при наведении мыши
    '(mouseleave)': 'hide()',  //вызов Ф при отведении мыши
    '(click)': 'hide()',  //вызов Ф при клике на элемент на котором висит наша директива
  },
})

export class TooltipDirective implements OnDestroy {
  // сюда расположим элемент на который повесили директиву, чтобы получить его координаты
  private element = inject(ElementRef<HTMLElement>);
  // заинжектим renderer, чтобы ниже его использовать - создавать новый элемент в DOM
  private renderer = inject(Renderer2);
  // создадим span, котрого в начале может и не быть - null
  private tooltip: HTMLElement | null = null;
  private tooltipArrow: HTMLElement | null = null;

  // по имени alias: appTooltip из шаблона передается слово которое будет всплывать для пользователя
  tooltipText = input('', { alias: 'appTooltip' });

  show() {
    //показывает tooltip
    if (!this.tooltipText()) return; //если в tooltipText ничего не пришло, выходим из функции

    //если что-то пришло нужно показать пользователю span, наш tooltip
    this.tooltip = this.renderer.createElement('span'); //создали эл
    this.renderer.appendChild(this.tooltip, this.renderer.createText(this.tooltipText())); //разместили в него текст, кот прописали в шаблоне
    this.renderer.addClass(this.tooltip, 'tooltip'); //и добавим класс tooltip для css - там описываем стиль для всплывающего окошка
    this.renderer.appendChild(document.body, this.tooltip); //tooltip добавляем в document.body - самое лучшее для tooltip

    // далее нужно получить координаты element, где будет открываться tooltip
    const rect = this.element.nativeElement.getBoundingClientRect();
    // далее задаем для tooltip следующие стили
    this.renderer.setStyle(this.tooltip, 'top', `${rect.bottom + 8}px`);
    this.renderer.setStyle(this.tooltip, 'left', `${rect.left + rect.width / 2}px`);
    this.renderer.setStyle(this.tooltip, 'transform', 'translateX(calc(-100% + 16px))');
  }

  hide() {   //скрывает tooltip
    if (this.tooltip) {
      this.renderer.removeChild(document.body, this.tooltip);
      this.tooltip = null; // удаляем
    }
  }

  ngOnDestroy() {  // скрываем элемент при выходе, когда скрывается крестик
    this.hide();
  }
}
