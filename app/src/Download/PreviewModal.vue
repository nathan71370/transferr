<template lang="pug">
  modal.preview-modal(v-if="current", @close="current=false", :has-header="true", @next="next", @prev="prev")
    .pop-title(slot="header")
      b {{current.metadata.name}}
      small.muted {{currentIndex+1}} / {{files.length}}
      span.pop-tools
        button.icon-btn(type="button", :title="$root.lang.previous", :aria-label="$root.lang.previous", @click="prev", v-show="currentIndex > 0")
          icon(name="arrow-left")
        button.icon-btn(type="button", :title="$root.lang.next", :aria-label="$root.lang.next", @click="next", v-show="currentIndex < files.length-1")
          icon(name="arrow-right")
        button.icon-btn(type="button", :title="$root.lang.lineWrap", :aria-label="$root.lang.lineWrap", @click="lineWrap = !lineWrap", :data-on="lineWrap", v-show="current.previewType === 'text'")
          icon(name="undo-alt", flip="vertical")
    div(slot="body")
      img(v-if="current.previewType === 'image'", :src="current.url", alt="")
      pre(v-if="current.previewType === 'text'", :style="{'white-space':lineWrap?'pre-wrap':'pre'}") {{ previewText }}
      p.danger(v-if="current.previewType === false", style="text-align:center")
        strong {{ $root.lang.noPreviewAvailable }}
</template>


<script type="text/babel">
  import Modal from '../common/Modal.vue';
  import 'vue-awesome/icons/arrow-left';
  import 'vue-awesome/icons/arrow-right';
  import 'vue-awesome/icons/undo-alt';

  export default {
    components: { Modal },
    props: ['preview', 'files', 'maxSize'],
    data() {
      return {
        previewText: '',
        lineWrap: false,
        current: false
      };
    },

    computed: {
      currentIndex: function() {
        return this.files.indexOf(this.current);
      }
    },

    watch: {
      preview: function(preview) {
        this.current = preview
      },
      current: function(val, old) {
        if(val === false) this.$emit('close');
        if(val.previewType === 'text' && val !== old) this.getPreviewText();
      },
    },

    methods: {
      next() {
        if(this.currentIndex >= this.files.length-1) return;
        this.current = this.files[this.currentIndex + 1];
      },

      prev() {
        if(this.currentIndex <= 0) return;
        this.current = this.files[this.currentIndex - 1];
      },

      getPreviewText() {
        this.previewText = '';
        const xhr = new XMLHttpRequest();
        xhr.open('GET', this.current.url);
        xhr.onload = () => {
          if(xhr.status === 200) {
            this.previewText = xhr.responseText
          } else {
            this.previewText = `${xhr.status} ${xhr.statusText}: ${xhr.responseText}`;
          }
        };
        xhr.send();
      },
    }
  };
</script>
