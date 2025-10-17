<template>
  <commonDialog
    :show="dialogConfig.show"
    width="400px"
    :buttons="dialogConfig.buttons"
    :show-cancel="false"
    @close="closeDialog"
  >
    <el-form ref="formDataRef" :model="formData" label-width="80px" @submit.prevent :rules="rules">
      <el-form-item label="UID">
        {{ formData.userId }}
      </el-form-item>

      <el-form-item label="头像" prop="avatar">
        <ImageCoverSelect
          :cover-width="150"
          :cut-width="150"
          :scale="1"
          :cover-image="formData.avatar"
        ></ImageCoverSelect>
      </el-form-item>

      <el-form-item label="昵称" prop="nickName">
        <el-input
          v-model="formData.nickName"
          placeholder="昵称"
          :maxlength="20"
          show-word-limit
        ></el-input>
      </el-form-item>

      <el-form-item label="性别" prop="sex">
        <el-radio-group v-model="formData.sex">
          <el-radio :value="0">女</el-radio>
          <el-radio :value="1">男</el-radio>
          <el-radio :value="2">保密</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="出生日期" prop="birthday">
        <el-date-picker
          v-model="formData.birthday"
          type="date"
          placeholder="请选择出生日期"
          value-format="YYYY-MM-DD"
        ></el-date-picker>
      </el-form-item>

      <el-form-item label="学校" prop="school">
        <el-input
          v-model="formData.school"
          placeholder="学校信息"
          :maxlength="20"
          show-word-limit
        ></el-input>
      </el-form-item>

      <el-form-item label="简介" prop="personIntroduction">
        <el-input
          clearable
          type="textarea"
          :rows="3"
          :maxlength="80"
          resize="none"
          v-model="formData.personIntroduction"
          show-word-limit
        ></el-input>
      </el-form-item>

      <el-form-item label="公告" prop="noticeInfo">
        <el-input
          clearable
          type="textarea"
          :rows="5"
          :maxlength="300"
          resize="none"
          placeholder="公告"
          v-model="formData.noticeInfo"
          show-word-limit
        ></el-input>
      </el-form-item>
    </el-form>
  </commonDialog>
</template>

<script setup lang="ts">
import { updateUserInfoHttpRequest } from '@/services/api/uHome'
import { uploadImageHttpRequest } from '@/services/api/video'
import message from '@/utils/message'
import { nextTick, provide, ref } from 'vue'
import { useRoute } from 'vue-router'

const emits = defineEmits(['reload'])

type FormData = {
  avatar: string
  userId: string
  birthday: string
  sex: number
  nickName: string
  personIntroduction: string
  school: string
  noticeInfo: string
}

const route = useRoute()

const dialogConfig = ref({
  show: false,
  title: '修改用户信息',
  buttons: [
    {
      type: 'primary' as const,
      text: '确定',
      click: (e: any): void => {
        submitForm()
      }
    }
  ]
})

provide('cutImageCallback', ({ coverImage }: { coverImage: string }) => {
  formData.value.avatar = coverImage
})

const initialFormData: FormData = {
  avatar: '',
  userId: '',
  birthday: '',
  sex: 2,
  nickName: '',
  personIntroduction: '',
  school: '',
  noticeInfo: ''
}

const formData = ref<FormData>({} as FormData)
const formDataRef = ref()

const rules = {
  avatar: [{ required: true, message: '请上传头像' }],
  nickName: [{ required: true, message: '昵称不能为空' }],
  sex: [{ required: true, message: '性别不能为空' }]
}

const show = (data: FormData) => {
  dialogConfig.value.show = true
  nextTick(() => {
    formDataRef.value.resetFields()
    formData.value = Object.assign({}, data)
  })
}

const closeDialog = () => {
  dialogConfig.value.show = false
}

defineExpose({
  show
})

//提交表单
const submitForm = () => {
  formDataRef.value.validate(async (valid: any) => {
    if (!valid) return
    //获取表单数据
    let params = {} as FormData
    Object.assign(params, formData.value)
    if ((params.avatar as any) instanceof File) {
      //上传头像
      const avatar = await uploadImageHttpRequest({
        file: params.avatar as unknown as File,
        createIsThumbnail: true
      })
      if (!avatar) return

      params.avatar = avatar.data
    }

    //更新用户信息
    await updateUserInfoHttpRequest(params)

    // formDataRef.value?.resetFields()
    dialogConfig.value.show = false
    message.success('修改成功')
    emits('reload')
  })
}
</script>

<style lang="less" scoped></style>
