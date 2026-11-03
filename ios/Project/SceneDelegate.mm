#import "SceneDelegate.h"

#import "AppDelegate.h"
#import <React/RCTLinkingManager.h>

// iOS 27 SDK부터 UIScene 생명주기 채택이 필수다(TN3187). 앱 윈도우는 여전히
// RCTAppDelegate(didFinishLaunching)가 만들므로, 여기서는 그 윈도우를 씬에
// 붙이고 딥링크/유니버설 링크 이벤트를 RCTLinkingManager로 전달만 한다.
@implementation SceneDelegate

- (void)scene:(UIScene *)scene
    willConnectToSession:(UISceneSession *)session
                 options:(UISceneConnectionOptions *)connectionOptions
{
  if (![scene isKindOfClass:[UIWindowScene class]]) {
    return;
  }

  AppDelegate *appDelegate = (AppDelegate *)UIApplication.sharedApplication.delegate;
  self.window = appDelegate.window;
  self.window.windowScene = (UIWindowScene *)scene;
  [self.window makeKeyAndVisible];

  // 앱이 꺼진 상태에서 딥링크/유니버설 링크로 열린 경우 (씬 환경에서는
  // AppDelegate의 openURL/continueUserActivity가 호출되지 않는다)
  for (UIOpenURLContext *context in connectionOptions.URLContexts) {
    [RCTLinkingManager application:UIApplication.sharedApplication
                           openURL:context.URL
                           options:@{}];
  }
  for (NSUserActivity *activity in connectionOptions.userActivities) {
    [RCTLinkingManager application:UIApplication.sharedApplication
              continueUserActivity:activity
                restorationHandler:^(NSArray<id<UIUserActivityRestoring>> *_Nullable restorableObjects){}];
  }
}

// 앱 실행 중 딥링크(thebox://)로 열릴 때
- (void)scene:(UIScene *)scene openURLContexts:(NSSet<UIOpenURLContext *> *)URLContexts
{
  for (UIOpenURLContext *context in URLContexts) {
    [RCTLinkingManager application:UIApplication.sharedApplication
                           openURL:context.URL
                           options:@{}];
  }
}

// 앱 실행 중 유니버설 링크로 열릴 때
- (void)scene:(UIScene *)scene continueUserActivity:(NSUserActivity *)userActivity
{
  [RCTLinkingManager application:UIApplication.sharedApplication
            continueUserActivity:userActivity
              restorationHandler:^(NSArray<id<UIUserActivityRestoring>> *_Nullable restorableObjects){}];
}

@end
