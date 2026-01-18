import pygame
import math

# 初始化 Pygame
pygame.init()

# 设置窗口大小和标题
window_width = 800
window_height = 600
window = pygame.display.set_mode((window_width, window_height))
pygame.display.set_caption("小球在多边形内弹跳")

# 定义颜色
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)

# 载入背景图片（可以替换为空白图像）
try:
    background = pygame.Surface((window_width, window_height))
    background.fill(BLACK)
except pygame.error:
    print("无法加载背景图片。")
    exit()

# 定义多边形边界
polygon_points = [
    (window_width // 2 - 100, window_height // 2),
    (window_width // 2 + 100, window_height // 2),
    (window_width // 2, window_height // 2 + 200),
]

# 定义小球参数
ball_radius = 15
ball_center = [window_width // 2, window_height // 2]
dx = -8
dy = 8

# 设置帧率和运行时长
clock = pygame.time.Clock()
frame_rate = 60
running = True

while running:
    # 主循环
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        elif event.type == pygame.KEYDOWN:
            if event.key == pygame.K_ESCAPE:
                running = False

    # 更新窗口内容
    window.fill(BLACK)
    background.blit(background, (0, 0))

    # 绘制多边形边界
    pygame.draw.polygon(window, WHITE, polygon_points)

    # 计算小球的新位置
    ball_center[0] += dx
    ball_center[1] -= dy

    # 检查是否碰到边界
    x, y = ball_center
    for point in polygon_points:
        px, py = point
        if (x - px) ** 2 + (y - py) ** 2 <= ball_radius**2:
            dx *= -1
            dy *= -1

    # 绘制小球
    pygame.draw.circle(window, WHITE, tuple(ball_center), ball_radius)

    # 更新帧率
    pygame.display.flip()
    clock.tick(frame_rate)

pygame.quit()
