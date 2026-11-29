# Колбасный справочник для Android

Исходники Android-клиента. Приложение умеет загружать каталог технологических карт, искать и фильтровать рецепты, сохранять избранное и пересчитывать ингредиенты по массе сырья.

В этом дереве нет рецептов и фотографий из опубликованного APK. Калькулятор доступен сразу. Для работы каталога укажите адрес каталога JSON, который вы можете распространять, в разделе «Инфо» и нажмите «Обновить». Формат описан в [src/services/catalog.ts](src/services/catalog.ts) и [src/types/index.ts](src/types/index.ts). Опубликованный APK 1.0.9 содержит другой встроенный набор данных.

## Сборка

Нужны Node.js 24, JDK 21 и Android SDK 36. Настройте `ANDROID_HOME` и выполните из корня репозитория:

```sh
npm ci
npm test
npm run build
npx --no-install cap sync android
cd android
./gradlew assembleRelease
```

В Windows вместо последней команды запустите `gradlew.bat assembleRelease`. APK без подписи будет в `android/app/build/outputs/apk/release/`. Для локальной установки можно собрать `assembleDebug`.

## Лицензия

Оригинальный код, опубликованный в этом репозитории, распространяется по [Apache License 2.0](LICENSE). Компоненты сторонних проектов сохраняют свои лицензии. Условия для шаблона Capacitor и Gradle Wrapper приведены в [NOTICE](NOTICE).
