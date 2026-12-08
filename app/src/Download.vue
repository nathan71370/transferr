<template lang="pug">
  .download-app.page
    .note.danger(v-show="error")
      icon(name="exclamation-triangle")
      |  {{ error }}
    .gate(v-if='needsPassword')
      h2 {{ $root.lang.password }}
      input.field(type='password', v-model='password', @keyup.enter='password.length && fetchBucket()' autofocus)
      p.danger(v-show='passwordWrong')
        strong {{ $root.lang.accessDenied }}
      button.decrypt.btn(:disabled='password.length<1', @click='fetchBucket()')
        icon(name="key")
        span.btn-label {{ $root.lang.decrypt }}
    template(v-if='!needsPassword && !loading')
      .top
        h1 {{ $root.lang.files }}
        span.count {{ files.length }}
          template(v-if="totalSize > 0")  · {{ humanFileSize(totalSize) }}
        .top-side.btn-download-archive(v-if="downloadsAvailable")
          a.btn.btn-sm(
            @click="downloadAll('zip')"
            @keydown.enter.prevent="downloadAll('zip')"
            @keydown.space.prevent="downloadAll('zip')"
            :title="$root.lang.zipDownload"
            tabindex="0"
            role="button"
          )
            icon(name="download", scale="0.9")
            |  zip
          a.btn.btn-quiet.btn-sm(
            @click="downloadAll('tar.gz')"
            @keydown.enter.prevent="downloadAll('tar.gz')"
            @keydown.space.prevent="downloadAll('tar.gz')"
            :title="$root.lang.tarGzDownload"
            tabindex="0"
            role="button"
          )
            icon(name="download", scale="0.9")
            |  tar.gz
      ul.rows.rows-link.files
        li(
          v-for='file in files',
          @click='download(file)',
          @keydown.enter.self.prevent='download(file)',
          @keydown.space.self.prevent='download(file)',
          :title="$root.lang.download",
          tabindex="0",
          role="button"
        )
          file-icon(:file='file')
          .row-text
            .row-name
              b {{ file.metadata.name }}
              small.file-size(v-if="isFinite(file.size)") {{ humanFileSize(file.size) }}
            p.row-comment(v-if="file.metadata.comment") {{ file.metadata.comment }}
          .row-actions
            span.got.downloaded(v-show='file.downloaded')
              icon(name="check", scale="0.7")
            clipboard.icon-btn(:value='baseURI + file.url', @change='copied(file, $event)', :title='$root.lang.copyToClipboard')
              template(v-slot:default="{ state }")
                icon(:name="state === 'copied' ? 'check' : 'copy'")
            a.icon-btn(:title="$root.lang.preview", @click.prevent.stop="preview=file", v-if="file.previewType", tabindex="0", role="button", @keydown.enter.prevent.stop="preview=file")
              icon(name="eye")
            span.icon-btn(data-on, aria-hidden="true")
              icon(name="download")

    preview-modal(:preview="preview", :files="previewFiles", :max-size="config.maxPreviewSize", @close="preview=false")
</template>


<script>
  "use strict";

  import FileIcon from './common/FileIcon.vue';
  import Clipboard from './common/Clipboard.vue';
  import PreviewModal from './Download/PreviewModal.vue';

  import 'vue-awesome/icons/exclamation-triangle';
  import 'vue-awesome/icons/copy';
  import 'vue-awesome/icons/check';
  import 'vue-awesome/icons/download';
  import 'vue-awesome/icons/key';
  import 'vue-awesome/icons/eye';

  function getPreviewType(file, maxSize) {
    if(!file || !file.metadata) return false;
    if(file.metadata.retention === 'one-time') return false;
    // no preview for files size > 2MB
    if(file.size > maxSize) return false;
    if(file.metadata.type && file.metadata.type.match(/^image\/.*/)) return 'image';
    else if(file.metadata.type && file.metadata.type.match(/(text\/|xml|json|javascript|x-sh)/)
      || file.metadata.name && file.metadata.name
        .match(/\.(jsx|vue|sh|pug|less|scss|sass|c|h|conf|log|bat|cmd|lua|class|java|py|php|yml|sql|md)$/)) {
      return 'text';
    }
    return false;
  }

  export default {
    name: 'app',
    components: { FileIcon, Clipboard, PreviewModal },
    data () {
      return {
        files: [],
        sid: document.location.pathname.match(/^.*\/([^\/?#]+)/)[1],
        baseURI: this.$root.baseURI,
        passwordWrong: false,
        needsPassword: false,
        loading: true,
        password: '',
        content: '',
        error: '',
        config: {},
        archiveToken: '',
        preview: false
      }
    },

    computed: {
      downloadsAvailable: function() {
        if (!this.archiveToken) return false;
        return this.files.filter(f => !f.downloaded || f.metadata.retention !== 'one-time').length > 0
      },
      totalSize: function() {
        return this.files.reduce((sum, f) => sum + (this.isFinite(f.size) ? f.size : 0), 0);
      },
      previewFiles: function() {
        return this.files.filter(f => !!f.previewType);
      }

    },

    methods: {

      download(file) {
        if(file.downloaded && file.metadata.retention === 'one-time') {
          alert(this.$root.lang.oneTimeDownloadExpired);
          return;
        }
        const aEl = document.createElement('a');
        aEl.setAttribute('href', file.url);
        aEl.setAttribute('download', file.metadata.name);
        aEl.style.display = 'none';
        document.body.appendChild(aEl);
        aEl.click();
        document.body.removeChild(aEl);
        file.downloaded = true;
      },

      async downloadAll(format) {
        let token = this.archiveToken;
        if (!token) {
          console.error('Archive token not found.');
          return;
        }
        document.location.href = this.$root.baseURI
          + '/files/' + this.sid + '++'
          + this.archiveToken + '.' + format;
        this.files.forEach(f => { f.downloaded = true; })
      },

      copied(file, $event) {
        file.downloaded = $event === 'copied';
      },

      humanFileSize(fileSizeInBytes) {
        let i = -1;
        const byteUnits = [' kB', ' MB', ' GB', ' TB', 'PB', 'EB', 'ZB', 'YB'];
        let size = fileSizeInBytes;
        do {
          size = size / 1024;
          i++;
        }
        while(size > 1024);
        return Math.max(size, 0.01).toFixed(2) + byteUnits[i];
      },

      newSession() {
        document.location.href = this.$root.baseURI;
      },

      isFinite(value) {
        if(typeof value !== 'number') return false;
        return !(value !== value || value === Infinity || value === -Infinity);
      },

      fetchBucket() {
        const xhr = new XMLHttpRequest();
        xhr.open('GET', this.sid + '.json');
        if(this.password) {
          xhr.setRequestHeader('x-download-pass', this.password);
        }
        xhr.onload = () => {
          if (xhr.status === 200) {
            try {
              const data = JSON.parse(xhr.responseText);
              this.config = data.config;
              this.archiveToken = data.archiveToken || '';
              this.files = data.items.map(f => {
                return Object.assign(f, {
                  downloaded: false,
                  previewType: getPreviewType(f, this.config.maxPreviewSize)
                });
              });
              this.loading = false;
              this.needsPassword = false;
            }
            catch (e) {
              this.error = e.toString();
            }
          } else if (xhr.status === 401) {
            if(this.needsPassword) {
              this.passwordWrong = true;
            } else {
              this.needsPassword = true;
            }
            this.loading = false;
          } else {
            this.error = `${ xhr.status } ${ xhr.statusText }: ${ xhr.responseText }`;
          }
        };
        xhr.send();
      },
    },

    beforeMount() {
      this.fetchBucket();
    }
  }
</script>
