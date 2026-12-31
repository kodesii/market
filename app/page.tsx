'use client';

import Button from './components/Button';
import FormPage from './components/FormPage';
import Input from './components/Input';
import Textarea from './components/Textarea';
import { useAlert } from './components/Alert';

export default function Home() {
  const { show } = useAlert();

  return (
    <FormPage width="sm" title={'FormPage'}>
      <Input label="Input" placeholder="Введите значение" />
      <Input label="Input" error="Ошибка" />
      <Textarea label="Textarea" placeholder="Введите значение" />
      <Textarea label="Textarea" error="Ошибка" />
      <Button onClick={() => show('Успешно')}>Проверка Alert</Button>
      <Button variant="secondary">Secondary</Button>
    </FormPage>
  );
}
