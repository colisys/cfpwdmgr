<script setup lang="ts">
import { f7Block, f7Link, f7Navbar, f7NavLeft, f7Page } from 'framework7-vue';
</script>

<template>
  <f7Page name="about">
    <f7Navbar>
      <f7NavLeft>
        <f7Link icon-only icon-f7="arrow_left" back></f7Link>
      </f7NavLeft>
      {{ $t('app.about') }}
    </f7Navbar>
    <f7Block> </f7Block>
  </f7Page>
</template>
