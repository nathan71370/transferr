<template lang="pug">
  .surface-block(v-if="config && config.retentions")
    h2 {{ $root.lang.settings }}
    .form
      .form-item
        label(for='retention') {{ $root.lang.retention }}
        span.select
          select#retention(:value='retention', :disabled='disabled',
          @change="$store.commit('upload/RETENTION', $event.target.value)")
            option(
              v-for='(label, seconds) in config.retentions'
              :value="seconds"
              :selected="seconds === retention"
            ) {{ $root.lang.retentions[seconds] || label }}
      .form-item
        label(for='password') {{ $root.lang.password }}
        .with-btn
          input#password.field(
            type='text'
            :value='password'
            @input="$store.commit('upload/PASSWORD', $event.target.value)"
            :disabled='disabled'
            :placeholder="config.requireBucketPassword ? $root.lang.required : $root.lang.optional"
            :required="config.requireBucketPassword"
            :aria-invalid="config.requireBucketPassword && !password ? 'true' : 'false'"
            autocomplete="off"
          )
          button.icon-btn(
            type='button'
            :title='$root.lang.generateRandomPassword'
            :aria-label='$root.lang.generateRandomPassword'
            :disabled='disabled'
            @click='generatePassword()'
          )
            icon(name="key")
</template>

<script type="text/babel">
  import { mapState } from 'vuex';
  import 'vue-awesome/icons/key';

  const passGen = {
    _pattern: /[A-Z0-9_\-+!]/,
    _getRandomByte: function() {
      const result = new Uint8Array(1);
      let fixedcrypto = window.msCrypto;
      if (!fixedcrypto) {
        fixedcrypto = window.crypto;
      }
      fixedcrypto.getRandomValues(result);
      return result[0];
    },
    generate: function(length) {
      let fixedcrypto2 = window.msCrypto;
      if (!fixedcrypto2) {
        fixedcrypto2 = window.crypto;
      }
      if (!fixedcrypto2 || !fixedcrypto2.getRandomValues) return '';
      return Array.apply(null, { 'length': length }).map(function() {
        let result;
        while (true) {
          result = String.fromCharCode(this._getRandomByte());
          if (this._pattern.test(result)) return result;
        }
      }, this).join('');
    }
  };

  export default {
    name: 'Settings',

    computed: mapState({
      config: 'config',
      disabled: 'disabled',
      retention: state => state.upload.retention,
      password: state => state.upload.password,
    }),

    methods: {
      generatePassword() {
        if (this.disabled) return;
        this.$store.commit('upload/PASSWORD', passGen.generate(10));
      }
    }
  };
</script>
