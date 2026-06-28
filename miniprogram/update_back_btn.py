import os
import re

# 新的返回键样式
NEW_BACK_BTN = """.back-btn {
  position: fixed;
  top: calc(env(safe-area-inset-top) + 16rpx);
  left: 20rpx;
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: rgba(255,255,255,.8);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  border: 1rpx solid rgba(255,255,255,.6);
  box-shadow: 0 2rpx 16rpx rgba(0,0,0,.08);
}"""

# 需要更新的页面目录
pages_dir = r'C:\Users\LAN\Desktop\test\miniprogram\pages'

# 遍历所有子目录
for dir_name in os.listdir(pages_dir):
    wxss_file = os.path.join(pages_dir, dir_name, f'{dir_name}.wxss')
    if os.path.exists(wxss_file):
        with open(wxss_file, 'r', encoding='utf-8') as f:
            content = f.read()

        # 检查是否包含 .back-btn
        if '.back-btn {' in content or '.back-btn{' in content:
            # 替换 .back-btn { ... } 块
            pattern = r'\.back-btn\s*\{[^}]*\}'
            if re.search(pattern, content):
                new_content = re.sub(pattern, NEW_BACK_BTN.strip(), content)
                with open(wxss_file, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                print(f'已更新: {dir_name}')

print('\nDone!')
