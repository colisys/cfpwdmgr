<template>
  <f7-page name="welcome">
    <f7-navbar large>
      <f7-nav-title>{{ $t('app.title') }}</f7-nav-title>
      <f7-nav-title-large>{{ $t('app.title') }}</f7-nav-title-large>
    </f7-navbar>
    <f7-toolbar bottom>
      <f7-toolbar-pane>
        <f7-link href="/about">{{ $t('app.about') }}</f7-link>
        <f7-link href="/user/deregister">{{ $t('user.deregister') }}</f7-link>
        <f7-link href="/startup/login">{{ $t('app.register') }}/{{ $t('app.login') }}</f7-link>
      </f7-toolbar-pane>
    </f7-toolbar>
    <f7-block>
      <p>{{ $t('app.description') }}</p>
    </f7-block>
  </f7-page>
</template>

<script setup lang="ts">
import {
  f7Page,
  f7Navbar,
  f7NavTitle,
  f7NavTitleLarge,
  f7Toolbar,
  f7ToolbarPane,
  f7Link,
  f7Block,
} from 'framework7-vue';
</script>
