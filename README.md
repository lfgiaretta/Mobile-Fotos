# 📸 Diário Fotográfico

Um aplicativo mobile de diário fotográfico com autenticação local e CRUD completo, desenvolvido com React Native e Expo.

## ✨ Funcionalidades

### 🔐 Autenticação Local

- Criação de PIN de 4 a 6 dígitos na primeira execução
- Login com PIN para acessar o diário
- Autenticação armazenada localmente no AsyncStorage

### 📝 CRUD Completo

#### Criar Entrada

- Tirar fotos usando `expo-camera`
- Escolher fotos da galeria com `expo-image-picker`
- Adicionar título e descrição
- Salvar fotos permanentemente com `expo-file-system`
- Armazenar entradas no `AsyncStorage`

#### Listar Entradas

- Visualizar todas as entradas do diário
- Ordenadas da mais recente para a mais antiga
- Miniatura da foto, título e data

#### Visualizar Entrada

- Foto em tamanho grande
- Título, descrição e data completa
- Botões para editar ou excluir

#### Editar Entrada

- Alterar título e descrição
- Opção para trocar a foto (câmera ou galeria)
- Exclusão automática da foto antiga ao trocar

#### Excluir Entrada

- Remove entrada do AsyncStorage
- Deleta arquivo de foto do FileSystem
- Confirmação antes de excluir

## 🛠️ Tecnologias Utilizadas

- **React Native** com **Expo** (Managed Workflow)
- **TypeScript** para tipagem
- **Expo Router** para navegação
- **expo-camera** - Captura de fotos com a câmera
- **expo-file-system** - Salvamento permanente de arquivos
- **expo-image-picker** - Seleção de fotos da galeria
- **@react-native-async-storage/async-storage** - Armazenamento local de dados

## 📦 Instalação

1. Instale as dependências:

```bash
npm install
```

2. Execute o aplicativo:

```bash
npx expo start
```

3. Use o Expo Go no seu dispositivo móvel ou um emulador para testar

## 📱 Como Usar

### Primeira Execução

1. Ao abrir o app pela primeira vez, você será solicitado a criar um PIN
2. Digite um PIN de 4 a 6 dígitos
3. Confirme o PIN
4. Pronto! Você está autenticado

### Próximas Execuções

1. Digite seu PIN para acessar o diário

### Criar Nova Entrada

1. Toque no botão "+" no canto inferior direito
2. Escolha entre tirar uma foto ou selecionar da galeria
3. Adicione um título (obrigatório)
4. Adicione uma descrição (opcional)
5. Toque em "Salvar"

### Visualizar Entrada

1. Na tela principal, toque em uma entrada
2. Veja a foto em tamanho grande e todas as informações

### Editar Entrada

1. Na tela de visualização, toque em "Editar"
2. Modifique o título, descrição ou foto
3. Toque em "Salvar"

### Excluir Entrada

1. Na tela de visualização, toque em "Excluir"
2. Confirme a exclusão
3. A entrada e a foto serão removidas permanentemente

### Sair do App

1. Na tela principal, toque em "Sair"
2. Você precisará digitar o PIN novamente na próxima vez

## 📂 Estrutura do Projeto

```
app/
  _layout.tsx          # Layout raiz com AuthProvider
  index.tsx            # Tela principal (lista de entradas)
  create.tsx           # Criar nova entrada
  entry/[id].tsx       # Visualizar entrada
  edit/[id].tsx        # Editar entrada

contexts/
  AuthContext.tsx      # Gerenciamento de autenticação

screens/
  CreatePinScreen.tsx  # Tela de criação de PIN
  LoginScreen.tsx      # Tela de login com PIN
  HomeScreen.tsx       # Tela principal com lista
  CreateEntryScreen.tsx # Tela de criação de entrada
  ViewEntryScreen.tsx   # Tela de visualização
  EditEntryScreen.tsx   # Tela de edição

types/
  index.ts             # Interfaces TypeScript

utils/
  storage.ts           # Funções de manipulação de dados
```

## 🔒 Segurança

- **Autenticação Local**: O PIN é armazenado localmente no dispositivo
- **Sem Backend**: Todos os dados ficam apenas no dispositivo
- **Privacidade**: Nenhum dado é enviado para servidores externos

## 📝 Modelo de Dados

```typescript
interface DiaryEntry {
  id: string; // Timestamp da criação
  title: string; // Título da entrada
  description: string; // Descrição da entrada
  photoUri: string; // Caminho da foto no FileSystem
  createdAt: string; // Data de criação (ISO string)
}
```

## ⚠️ Observações Importantes

1. **Perda de PIN**: Se você esquecer o PIN, será necessário limpar os dados do app
2. **Backup**: Os dados são armazenados localmente. Faça backup se necessário
3. **Permissões**: O app solicita permissão para câmera e galeria no primeiro uso
4. **Armazenamento**: As fotos ocupam espaço no dispositivo

## 🚀 Build para Produção

Para criar um APK (Android) ou IPA (iOS):

```bash
# Android
eas build --platform android

# iOS
eas build --platform ios
```

## 📄 Licença

Este projeto foi desenvolvido para fins educacionais.

## 👨‍💻 Desenvolvimento

Desenvolvido com ❤️ usando React Native e Expo.
