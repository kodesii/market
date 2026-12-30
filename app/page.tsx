import Button from './components/Button';
import FormPage from './components/FormPage';
import Input from './components/Input';
import Textarea from './components/Textarea';

export default function Home() {
  return (
    <FormPage width="sm" title={'FormPage'}>
      <Input label="Input" placeholder="Введите значение" />
      <Input label="Input" error="Ошибка" />
      <Textarea label="Textarea" placeholder="Введите значение" />
      <Textarea label="Textarea" error="Ошибка" />
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
    </FormPage>
  );
}
