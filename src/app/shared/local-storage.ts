//три метода работы с localstorage

import { Service } from '@angular/core';

@Service()
export class LocalStorage {

  //метод получения данных и localstorage по ключу (T - это тип, передается как дженерик)
  getItem<T>(key: string): T | null {
    const savedValue = localStorage.getItem(key);
    if (!savedValue) {
      return null;
    }
    return JSON.parse(savedValue) as T;
  }

  //метод отправки данных в localstorage по ключу (T - это тип, передается как дженерик)
  setItem<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  //метод удаления из localstorage по ключу
  removeItem(key: string): void {
    localStorage.removeItem(key);
  }
}

