<template lang="pug">
  div.upload-files
    .drop(
      :aria-disabled="disabled ? 'true' : 'false'",
      v-show="files.length === 0",
      tabindex="0",
      role="button",
      @click="triggerFileInput()",
      @keydown.enter.prevent="triggerFileInput()",
      @keydown.space.prevent="triggerFileInput()"
    )
      span.drop-plus
        icon(name="plus", scale="1.5")
      h2 {{ $root.lang.dropFilesHere }}
      p.muted {{ $root.lang.chooseFiles }}
    ul.rows(v-show="files.length > 0")
      li(v-for="file in files")
        file-icon(:file="file._File")
        .row-text
          .row-name
            b {{ file.name }}
            small {{ file.humanSize }}
          input.row-input(type="text", :placeholder="$root.lang.comment", v-model="file.comment", :disabled="disabled", v-show="!disabled || file.comment")
          .row-error(v-if="file.error")
            icon(name="exclamation-triangle", scale="0.8")
            |  {{ file.error }}
        .row-actions
          button.icon-btn.file-remove(
            type="button",
            @click="$store.dispatch('upload/removeFile', file)",
            v-show="!disabled || bucketSizeError",
            :title="$root.lang.remove",
            :aria-label="$root.lang.remove"
          )
            icon(name="times")
        .row-bar(v-show="!file.error && state === 'uploading'")
          i(:style="{width: file.progress.percentage+'%'}")
    input#fileInput(type="file", @change="$store.dispatch('upload/addFiles', $event.target.files)", multiple="", :disabled="disabled", style="display: none")
    .rows-foot(v-show="files.length > 0")
      button.btn.btn-quiet.btn-sm(type="button", @click="triggerFileInput()", :disabled="disabled", v-show="state === 'new'")
        icon(name="plus", scale="0.8")
        |  {{ $root.lang.addFiles }}
      span
      span.count {{ files.length }} · {{ humanFileSize(bucketSize) }}
</template>


<script type="text/babel">
  import dragDrop from 'drag-drop';
  import 'vue-awesome/icons/exclamation-triangle'
  import 'vue-awesome/icons/plus'
  import 'vue-awesome/icons/times'
  import { mapGetters, mapState } from 'vuex';
  import FileIcon from '../common/FileIcon.vue';
  import { humanFileSize } from "./store/upload";

  export default {
    name: 'Files',

    components: { FileIcon },

    computed: {
      ...mapState('upload', ['files']),
      ...mapState(['state',]),
      ...mapGetters('upload', ['bucketSize', 'bucketSizeError']),
      ...mapGetters(['disabled']),
    },

    mounted() {
      // init drop files support on <body>
      this.dragDropCleanup = dragDrop('body', files => this.$store.dispatch('upload/addFiles', files));
    },

    watch: {
      state: function(state) {
        if(state === 'uploading') {
          this.dragDropCleanup();
        }
      }
    },

    methods: {
      humanFileSize,
      triggerFileInput() {
        if (this.disabled) return;
        const input = document.getElementById('fileInput');
        if (input) input.click();
      },
    }
  };
</script>
