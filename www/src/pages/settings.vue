<template>
  <f7Page>
    <f7Navbar>
      <f7NavLeft>
        <f7Link icon-f7="arrow_left" back></f7Link>
      </f7NavLeft>
      {{ $t('settings.title') }}
    </f7Navbar>

    <f7Block>
      <f7BlockTitle>{{ $t('settings.group.general.text') }}</f7BlockTitle>
      <f7List strong inset>
        <f7ListItem :title="$t('settings.group.general.displayPassword')">
          <template #after>
            <f7Toggle />
          </template>
        </f7ListItem>
      </f7List>
    </f7Block>
  </f7Page>
</template>

<script setup lang="ts">
import {
  f7Block,
  f7BlockTitle,
  f7Link,
  f7List,
  f7ListGroup,
  f7ListItem,
  f7Navbar,
  f7NavLeft,
  f7Page,
  f7Toggle,
} from 'framework7-vue';
</script>
