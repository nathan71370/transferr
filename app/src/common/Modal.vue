<template lang="pug">
  .pop-wrap(ref='modal', tabindex='-1', role='dialog', aria-modal='true', @click.self='close()', @keyup.esc='close()', @keyup.left="$emit('prev')", @keyup.right="$emit('next')")
    .pop
      .pop-head(v-if='hasHeader')
        slot(name='header')
        button.icon-btn(type='button', :aria-label="$root.lang && $root.lang.close || 'Close'", @click='close()')
          icon(name="times")
      .pop-body
        slot(name='body')
      .pop-head(v-if='hasFooter')
        slot(name='footer')
</template>

<script>

  export default {
    emits: ['close', 'prev', 'next'],
    props: {
      hasHeader: {
        type: Boolean,
        default: false
      },
      hasFooter: {
        type: Boolean,
        default: false
      }
    },

    mounted() {
      this.$nextTick(function() {
        this.$refs.modal.focus();
      });
    },

    methods: {
      close() {
        this.$emit('close');
      }
    }
  }
</script>
