<template lang="pug">
  .upload-app.page#uploadApp
    .top
      h1 {{ $root.lang.sendFiles }}
      .top-side(v-if="!showLogin && (files.length || state !== 'new')")
        a.pill.btn-new-session(
          @click='newSession()',
          @keydown.enter.prevent='newSession()',
          @keydown.space.prevent='newSession()',
          :title='$root.lang.newUpload',
          tabindex="0",
          role="button"
        )
          icon(name="plus", scale="0.8")
          span {{ $root.lang.newUpload }}
    .note.danger(v-show="error")
      icon(name="exclamation-triangle")
      |  {{ error }}
    form.gate.upload-uploadPassword(v-if='showLogin', @submit.prevent='setUploadPass()')
      h2 {{ $root.lang.uploadPassword }}
      input.field(type='password', v-model='uploadPassword', autofocus)
      p.danger(v-show='uploadPasswordWrong')
        strong {{ $root.lang.accessDenied }}
      button.uploadPass.btn(:disabled='uploadPassword.length<1', type="submit")
        icon(name="key")
        span.btn-label {{ $root.lang.login }}
    template(v-else-if="$root.configFetched")
      .done(v-show="state === 'uploaded'")
        .done-head
          span.sticker.sticker-xl
            icon(name="check", scale="1.5")
          h2 {{ $root.lang.uploadCompleted }}
        .share-link
          span {{ $root.lang.downloadLink }}
          .share-row
            a.share-url(:href='shareUrl') {{ shareUrl }}
            clipboard.btn(
              :value='shareUrl',
              :title="$root.lang.copyToClipboard",
              tabindex="0"
            )
        .done-actions.upload-success-btns
          a.btn.btn-quiet(
            v-if="!disableQrCode",
            @click.prevent="showQrCode",
            @keydown.enter.prevent="showQrCode",
            @keydown.space.prevent="showQrCode",
            href="#",
            :title="$root.lang.showQrCode",
            :aria-expanded="qrSrc ? 'true' : 'false'",
            tabindex="0",
            role="button"
          )
            icon(name="qrcode")
            |  QR code
          a.btn.btn-quiet(
            :href="mailLnk",
            :title="$root.lang.sendViaMail",
            tabindex="0"
          )
            icon(name="envelope")
            |  {{ $root.lang.email }}
        .qr(v-if="qrSrc")
          img(:src="qrSrc", alt="QR code")
      .sending.overall-process(v-show="state === 'uploading'")
        span.sticker.sticker-xl {{ percentUploaded }}%
        .sending-text {{ humanFileSize(bytesUploaded) }} / {{ humanFileSize(bucketSize) }}
        .track
          i(:style="{width: percentUploaded+'%'}")
      .split(:class="{'split-solo': state === 'uploaded'}")
        files
        .side(v-show="state !== 'uploaded'")
          settings
          button#uploadBtn.btn.btn-lg(v-show='showUploadBtn', @click="$store.dispatch('upload/upload')")
            icon(name="upload")
            span.btn-label {{ $root.lang.upload }}
          button#uploadRetryBtn.btn.btn-lg(v-show="state === 'uploadError'", @click="$store.dispatch('upload/upload')")
            icon(name="upload")
            span.btn-label {{ $root.lang.retry }}
</template>

<script type="text/babel">
  import { Encoder, Byte } from "@nuintun/qrcode";
  import { mapState, mapGetters } from 'vuex';

  import Settings from './Upload/Settings.vue';
  import Files from './Upload/Files.vue';
  import Clipboard from './common/Clipboard.vue'
  import 'vue-awesome/icons/plus';
  import 'vue-awesome/icons/key';
  import 'vue-awesome/icons/upload';
  import 'vue-awesome/icons/check';
  import 'vue-awesome/icons/spinner';
  import 'vue-awesome/icons/envelope';
  import 'vue-awesome/icons/qrcode';
  import 'vue-awesome/icons/exclamation-triangle';
  import { humanFileSize } from "./Upload/store/upload";


  export default {
    name: 'Upload',
    components: {
      Settings,
      Files,
      Clipboard,
    },

    data() {
      return {
        uploadPassword: '',
        uploadPasswordWrong: null,
        qrSrc: '',
      }
    },

    computed: {
      ...mapState(['state']),
      ...mapState('config', ['uploadPassRequired', 'uploadPass', 'requireBucketPassword', 'disableQrCode']),
      ...mapState('upload', ['sid', 'files', 'password']),
      ...mapGetters(['error', 'disabled']),
      ...mapGetters('upload', ['percentUploaded', 'shareUrl', 'bucketSize', 'bytesUploaded']),
      mailLnk: function() {
        return this.$store.state.config
          && this.$store.state.config.mailTemplate
          && this.$store.state.config.mailTemplate.replace('%%URL%%', this.shareUrl);
      },
      showLogin() {
        return this.uploadPassRequired && this.uploadPasswordWrong !== false;
      },
      showUploadBtn() {
        return this.files.length
          && !this.disabled
          && !this.files.some(file => file.error)
          && (this.requireBucketPassword && this.password || !this.requireBucketPassword)
      }
    },

    watch: {
      state: function(val) {
        if (val === 'uploaded' || val === 'uploadError') {
          const el = document.getElementById('uploadApp');
          if (!el || !el.scrollIntoView) return;
          el.scrollIntoView(true);
        }
      }
    },

    methods: {
      newSession() {
        if (!confirm(this.$root.lang.createNewUploadSession)) return;
        document.location.reload();
      },
      async setUploadPass() {
        try {
          this.$store.commit('config/SET', {uploadPass: this.uploadPassword});
          await this.$store.dispatch('config/fetch');
          this.uploadPasswordWrong = false;
        } catch(e) {
          if(e.code === 'PWDREQ') {
            this.uploadPassword = '';
            this.uploadPasswordWrong = true;
          } else {
            console.error(e);
          }
        }
      },
      showQrCode() {
        if (this.qrSrc) return this.qrSrc = '';
        this.qrSrc = new Encoder({level: 'H'}).encode(new Byte(this.shareUrl)).toDataURL(7, 10);
      },
      humanFileSize
    }

  }
</script>
